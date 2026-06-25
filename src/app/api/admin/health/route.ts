import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!(session?.user as any)?.isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [userCount, coupleCount, activeRooms, messageCount, dbOk] = await Promise.all([
    prisma.user.count(),
    prisma.couple.count(),
    prisma.room.count({ where: { isActive: true } }),
    prisma.message.count(),
    prisma.$queryRaw`SELECT 1`.then(() => true).catch(() => false),
  ]);

  return NextResponse.json({
    database: dbOk ? "healthy" : "unreachable",
    userCount,
    coupleCount,
    activeRooms,
    messageCount,
    socketServerUrl: process.env.NEXT_PUBLIC_SOCKET_URL,
    livekitConfigured: Boolean(process.env.LIVEKIT_API_KEY),
    youtubeConfigured: Boolean(process.env.YOUTUBE_API_KEY),
  });
}
