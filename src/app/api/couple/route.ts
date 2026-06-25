import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/utils";

/** Returns the current user's couple (creating an invite-ready stub couple if none exists yet). */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  let couple = await prisma.couple.findFirst({
    where: { OR: [{ userAId: userId }, { userBId: userId }] },
    include: { userA: true, userB: true, analytics: true },
  });

  if (!couple) {
    couple = await prisma.couple.create({
      data: { userAId: userId, inviteCode: generateCode(6) },
      include: { userA: true, userB: true, analytics: true },
    });
  }

  return NextResponse.json({ couple });
}
