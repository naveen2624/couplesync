import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/utils";

/** Creates a new private listening room for the user's couple (max 2 members by design — couple-scoped). */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const couple = await prisma.couple.findFirst({
    where: { OR: [{ userAId: userId }, { userBId: userId }] },
  });
  if (!couple) return NextResponse.json({ error: "Pair with your partner first" }, { status: 400 });

  const body = await req.json().catch(() => ({}));
  const name = typeof body?.name === "string" && body.name.trim() ? body.name.trim() : "Our Room";

  let code = generateCode(6);
  // extremely unlikely collision, but guard anyway
  while (await prisma.room.findUnique({ where: { code } })) code = generateCode(6);

  const room = await prisma.room.create({
    data: { code, name, coupleId: couple.id, createdById: userId },
  });

  return NextResponse.json({ room });
}

/** Lists the couple's active rooms. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const couple = await prisma.couple.findFirst({
    where: { OR: [{ userAId: userId }, { userBId: userId }] },
  });
  if (!couple) return NextResponse.json({ rooms: [] });

  const rooms = await prisma.room.findMany({
    where: { coupleId: couple.id, isActive: true },
    orderBy: { updatedAt: "desc" },
  });

  return NextResponse.json({ rooms });
}
