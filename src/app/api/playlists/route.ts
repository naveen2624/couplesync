import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getCoupleId(userId: string) {
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  return couple?.id ?? null;
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const coupleId = await getCoupleId((session.user as any).id);
  if (!coupleId) return NextResponse.json({ playlists: [] });

  const playlists = await prisma.playlist.findMany({
    where: { coupleId },
    include: { songs: { orderBy: { position: "asc" } }, createdBy: true },
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json({ playlists });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const coupleId = await getCoupleId(userId);
  if (!coupleId) return NextResponse.json({ error: "Pair with your partner first" }, { status: 400 });

  const { name, description } = await req.json().catch(() => ({}));
  if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

  const playlist = await prisma.playlist.create({
    data: { coupleId, createdById: userId, name, description },
  });

  if ((await prisma.playlist.count({ where: { coupleId } })) === 1) {
    await prisma.timelineEvent.create({
      data: { coupleId, type: "FIRST_PLAYLIST", title: "Your first playlist", description: name },
    });
  }

  return NextResponse.json({ playlist });
}
