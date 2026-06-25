import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** Full room state: current song, queue, ordered for the player + queue UI. */
export async function GET(_req: NextRequest, { params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const room = await prisma.room.findUnique({
    where: { code: params.code.toUpperCase() },
    include: {
      currentSong: true,
      queue: { orderBy: { position: "asc" }, where: { playedAt: null } },
      couple: { include: { userA: true, userB: true } },
    },
  });
  if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

  return NextResponse.json({ room });
}

/** Closes a room. */
export async function DELETE(_req: NextRequest, { params }: { params: { code: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.room.update({
    where: { code: params.code.toUpperCase() },
    data: { isActive: false },
  });

  return NextResponse.json({ ok: true });
}
