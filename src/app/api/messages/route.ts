import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Message history (sending happens over Socket.IO in real time — see server/socket-server.ts — this just persists/loads). */
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ messages: [] });

  const cursor = req.nextUrl.searchParams.get("cursor");
  const messages = await prisma.message.findMany({
    where: { coupleId: couple.id, deletedAt: null },
    include: { reactions: true, readReceipts: true },
    orderBy: { createdAt: "desc" },
    take: 50,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
  });

  return NextResponse.json({ messages: messages.reverse() });
}
