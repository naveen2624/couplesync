import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Persists a voice note. For the MVP this accepts a data: URL (audio is
 * small, base64-encoded inline) so it works with zero extra setup. For
 * production, swap this to upload the blob to S3 / Vercel Blob / Supabase
 * Storage first and store that public URL instead — the schema/UI don't
 * need to change, only this handler.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;

  const { roomId, audioUrl, durationMs, waveform } = await req.json().catch(() => ({}));
  if (!audioUrl) return NextResponse.json({ error: "audioUrl is required" }, { status: 400 });

  const voiceNote = await prisma.voiceNote.create({
    data: { roomId, senderId: userId, audioUrl, durationMs: durationMs || 0, waveform: waveform || [] },
  });

  return NextResponse.json({ voiceNote });
}
