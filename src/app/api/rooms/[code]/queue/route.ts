import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getRoom(code: string) {
  return prisma.room.findUnique({ where: { code: code.toUpperCase() } });
}

/** Add a song to the queue. */
export async function POST(req: NextRequest, { params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const room = await getRoom(params.code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  const { videoId, title, thumbnail, duration } = await req.json().catch(() => ({}));
  if (!videoId || !title) return NextResponse.json({ error: "videoId and title are required" }, { status: 400 });

  const count = await prisma.queueItem.count({ where: { roomId: room.id, playedAt: null } });
  const item = await prisma.queueItem.create({
    data: { roomId: room.id, videoId, title, thumbnail, duration: duration || 0, addedById: userId, position: count },
  });

  // First song ever played together is tracked for the timeline.
  const historyCount = await prisma.listeningHistory.count({ where: { coupleId: room.coupleId } });
  if (historyCount === 0) {
    await prisma.timelineEvent.create({
      data: { coupleId: room.coupleId, type: "FIRST_SONG", title: "Your first song together", description: title },
    });
  }

  // If nothing is currently playing, make this the current song.
  if (!room.currentSongId) {
    await prisma.room.update({ where: { id: room.id }, data: { currentSongId: item.id } });
  }

  return NextResponse.json({ item });
}

/** Remove a song, move its position, vote-skip, or shuffle the remaining queue. */
export async function PATCH(req: NextRequest, { params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const room = await getRoom(params.code);
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  const body = await req.json().catch(() => ({}));

  if (body.action === "remove") {
    await prisma.queueItem.delete({ where: { id: body.queueItemId } });
    return NextResponse.json({ ok: true });
  }

  if (body.action === "move") {
    const items = await prisma.queueItem.findMany({ where: { roomId: room.id, playedAt: null }, orderBy: { position: "asc" } });
    const idx = items.findIndex((i) => i.id === body.queueItemId);
    const newIdx = body.direction === "up" ? idx - 1 : idx + 1;
    if (idx < 0 || newIdx < 0 || newIdx >= items.length) return NextResponse.json({ ok: true });
    [items[idx], items[newIdx]] = [items[newIdx], items[idx]];
    await prisma.$transaction(items.map((item, i) => prisma.queueItem.update({ where: { id: item.id }, data: { position: i } })));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "shuffle") {
    const items = await prisma.queueItem.findMany({ where: { roomId: room.id, playedAt: null } });
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    await prisma.$transaction(shuffled.map((item, i) => prisma.queueItem.update({ where: { id: item.id }, data: { position: i } })));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "vote-skip") {
    await prisma.userSkipVote.upsert({
      where: { queueItemId_userId: { queueItemId: body.queueItemId, userId } },
      update: {},
      create: { queueItemId: body.queueItemId, userId },
    });
    const votes = await prisma.userSkipVote.count({ where: { queueItemId: body.queueItemId } });
    // Couple = 2 people max, so a single partner vote (2/2 isn't required since
    // either partner skipping together-listened music is enough) skips it.
    if (votes >= 1) {
      await prisma.queueItem.update({ where: { id: body.queueItemId }, data: { playedAt: new Date() } });
    }
    return NextResponse.json({ ok: true, votes });
  }

  if (body.action === "set-loop") {
    await prisma.room.update({ where: { id: room.id }, data: { loopQueue: Boolean(body.loopQueue) } });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
