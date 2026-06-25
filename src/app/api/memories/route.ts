import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ memories: [] });

  const videoId = req.nextUrl.searchParams.get("videoId");
  const memories = await prisma.memory.findMany({
    where: { coupleId: couple.id, ...(videoId ? { videoId } : {}) },
    include: { createdBy: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ memories });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ error: "Pair with your partner first" }, { status: 400 });

  const { videoId, songTitle, artist, thumbnail, text } = await req.json().catch(() => ({}));
  if (!videoId || !songTitle || !text) {
    return NextResponse.json({ error: "videoId, songTitle and text are required" }, { status: 400 });
  }

  const memory = await prisma.memory.create({
    data: { coupleId: couple.id, createdById: userId, videoId, songTitle, artist, thumbnail, text },
  });

  if ((await prisma.memory.count({ where: { coupleId: couple.id } })) === 1) {
    await prisma.timelineEvent.create({
      data: { coupleId: couple.id, type: "MEMORY_ADDED", title: "Your first memory", description: songTitle },
    });
  }

  return NextResponse.json({ memory });
}
