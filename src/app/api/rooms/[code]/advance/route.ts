import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Advances the room to the next or previous queued song, logging the finished one to listening history. */
export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const room = await prisma.room.findUnique({
    where: { code: params.code.toUpperCase() },
    include: { currentSong: true },
  });
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  const { direction } = await req.json().catch(() => ({ direction: "next" }));

  if (room.currentSong && direction === "next") {
    await prisma.queueItem.update({ where: { id: room.currentSong.id }, data: { playedAt: new Date() } });
    await prisma.listeningHistory.create({
      data: {
        coupleId: room.coupleId,
        userId,
        videoId: room.currentSong.videoId,
        title: room.currentSong.title,
        artist: null,
        thumbnail: room.currentSong.thumbnail,
        durationMs: room.currentSong.duration * 1000,
        together: true,
      },
    });
    await prisma.analytics.upsert({
      where: { coupleId: room.coupleId },
      update: {
        totalSongsTogether: { increment: 1 },
        totalMinutesTogether: { increment: Math.round(room.currentSong.duration / 60) },
        lastListenedAt: new Date(),
      },
      create: { coupleId: room.coupleId, totalSongsTogether: 1, totalMinutesTogether: Math.round(room.currentSong.duration / 60) },
    });
  }

  const remaining = await prisma.queueItem.findMany({
    where: { roomId: room.id, playedAt: null },
    orderBy: { position: "asc" },
  });

  let next = remaining[0] ?? null;
  if (!next && room.loopQueue) {
    // Re-open the whole queue for another lap
    await prisma.queueItem.updateMany({ where: { roomId: room.id }, data: { playedAt: null } });
    const replay = await prisma.queueItem.findMany({ where: { roomId: room.id }, orderBy: { position: "asc" } });
    next = replay[0] ?? null;
  }

  await prisma.room.update({
    where: { id: room.id },
    data: { currentSongId: next?.id ?? null, isPlaying: Boolean(next), positionMs: 0 },
  });

  return NextResponse.json({ currentSong: next });
}
