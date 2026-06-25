import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ events: [] });

  const events = await prisma.timelineEvent.findMany({
    where: { coupleId: couple.id },
    orderBy: { occurredAt: "asc" },
  });
  return NextResponse.json({ events });
}
