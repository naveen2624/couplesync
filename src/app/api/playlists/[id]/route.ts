import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));

  // Add a song
  if (body.action === "add-song") {
    const lastPos = await prisma.playlistSong.count({ where: { playlistId: params.id } });
    const song = await prisma.playlistSong.create({
      data: {
        playlistId: params.id,
        videoId: body.videoId,
        title: body.title,
        artist: body.artist,
        thumbnail: body.thumbnail,
        duration: body.duration || 0,
        position: lastPos,
      },
    });
    return NextResponse.json({ song });
  }

  // Reorder / remove song
  if (body.action === "remove-song") {
    await prisma.playlistSong.delete({ where: { id: body.songId } });
    return NextResponse.json({ ok: true });
  }

  // Rename / edit metadata
  const updated = await prisma.playlist.update({
    where: { id: params.id },
    data: {
      name: body.name ?? undefined,
      description: body.description ?? undefined,
      coverImage: body.coverImage ?? undefined,
    },
  });
  return NextResponse.json({ playlist: updated });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await prisma.playlist.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
