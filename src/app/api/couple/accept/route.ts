import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ inviteCode: z.string().min(4) });

/** Accepts a partner's invite code, pairing the two users into one Couple. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid invite code" }, { status: 400 });

  const targetCouple = await prisma.couple.findUnique({
    where: { inviteCode: parsed.data.inviteCode.toUpperCase() },
  });
  if (!targetCouple) return NextResponse.json({ error: "Invite code not found" }, { status: 404 });
  if (targetCouple.userAId === userId) {
    return NextResponse.json({ error: "You can't pair with yourself" }, { status: 400 });
  }
  if (targetCouple.userBId) {
    return NextResponse.json({ error: "This couple is already paired" }, { status: 400 });
  }

  // If the joining user already has their own stub couple row, remove it —
  // they're joining the inviter's couple instead.
  await prisma.couple.deleteMany({ where: { userAId: userId, userBId: null } });

  const paired = await prisma.couple.update({
    where: { id: targetCouple.id },
    data: { userBId: userId, pairedAt: new Date() },
  });

  await prisma.analytics.create({ data: { coupleId: paired.id } }).catch(() => {});
  await prisma.timelineEvent.create({
    data: { coupleId: paired.id, type: "PAIRED", title: "You paired up", description: "The beginning of your shared playlist." },
  });
  await prisma.notification.create({
    data: {
      coupleId: paired.id,
      recipientId: targetCouple.userAId,
      actorId: userId,
      type: "SYSTEM",
      message: "Your partner accepted your invite! 🎉",
    },
  });

  return NextResponse.json({ couple: paired });
}
