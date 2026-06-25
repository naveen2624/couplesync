import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createLiveKitToken } from "@/lib/livekit";
import { prisma } from "@/lib/prisma";

/** Issues a LiveKit join token scoped to one room, for the voice-chat panel. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const { roomCode } = await req.json().catch(() => ({}));
  if (!roomCode) return NextResponse.json({ error: "roomCode is required" }, { status: 400 });

  try {
    const token = await createLiveKitToken({
      roomName: `couplesync-${roomCode}`,
      userId,
      userName: session.user.name || "Partner",
    });

    await prisma.user.update({ where: { id: userId }, data: { status: "VOICE_ACTIVE" } }).catch(() => {});

    return NextResponse.json({ token, url: process.env.NEXT_PUBLIC_LIVEKIT_URL });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
