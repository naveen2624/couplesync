import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getCouple(userId: string) {
  return prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await getCouple(userId);
  if (!couple) return NextResponse.json({ mine: [], shared: [] });

  const [mine, shared] = await Promise.all([
    prisma.favorite.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.sharedFavorite.findMany({ where: { coupleId: couple.id }, orderBy: { favoritedAt: "desc" } }),
  ]);

  return NextResponse.json({ mine, shared });
}

/** Favoriting a song checks if the partner already favorited the same videoId — if so, promotes it to SharedFavorite. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await getCouple(userId);
  if (!couple) return NextResponse.json({ error: "Pair with your partner first" }, { status: 400 });

  const { videoId, title, artist, thumbnail } = await req.json().catch(() => ({}));
  if (!videoId) return NextResponse.json({ error: "videoId is required" }, { status: 400 });

  const favorite = await prisma.favorite.upsert({
    where: { userId_videoId: { userId, videoId } },
    update: {},
    create: { userId, coupleId: couple.id, videoId, title, artist, thumbnail },
  });

  const partnerId = couple.userAId === userId ? couple.userBId : couple.userAId;
  let shared = null;
  if (partnerId) {
    const partnerHasIt = await prisma.favorite.findUnique({
      where: { userId_videoId: { userId: partnerId, videoId } },
    });
    if (partnerHasIt) {
      shared = await prisma.sharedFavorite.upsert({
        where: { coupleId_videoId: { coupleId: couple.id, videoId } },
        update: {},
        create: { coupleId: couple.id, videoId, title, artist, thumbnail },
      });
      await prisma.notification.create({
        data: {
          coupleId: couple.id,
          recipientId: partnerId,
          actorId: userId,
          type: "PARTNER_FAVORITED",
          message: `You both love "${title}" now 💕`,
        },
      });
    }
  }

  return NextResponse.json({ favorite, shared });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const { videoId } = await req.json().catch(() => ({}));

  await prisma.favorite.deleteMany({ where: { userId, videoId } });
  return NextResponse.json({ ok: true });
}
