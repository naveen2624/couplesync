import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateCode } from "@/lib/utils";

/** Regenerates the current user's invite code (e.g. if they want a fresh link). */
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const couple = await prisma.couple.findFirst({ where: { userAId: userId } });
  if (!couple) return NextResponse.json({ error: "No couple found" }, { status: 404 });

  const updated = await prisma.couple.update({
    where: { id: couple.id },
    data: { inviteCode: generateCode(6) },
  });

  return NextResponse.json({ inviteCode: updated.inviteCode });
}
