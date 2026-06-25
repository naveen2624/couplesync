import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!(session?.user as any)?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const rooms = await prisma.room.findMany({
    where: { isActive: true },
    include: { couple: { include: { userA: true, userB: true } }, currentSong: true },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ rooms });
}
