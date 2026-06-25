import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = (session.user as any).id as string;
  const couple = await prisma.couple.findFirst({ where: { OR: [{ userAId: userId }, { userBId: userId }] } });
  if (!couple) return NextResponse.json({ analytics: null });

  const analytics = await prisma.analytics.findUnique({ where: { coupleId: couple.id } });

  const history = await prisma.listeningHistory.findMany({
    where: { coupleId: couple.id },
    orderBy: { playedAt: "desc" },
    take: 500,
  });

  // Weekly buckets (last 8 weeks)
  const weekly: Record<string, number> = {};
  for (const h of history) {
    const weekStart = new Date(h.playedAt);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const key = weekStart.toISOString().slice(0, 10);
    weekly[key] = (weekly[key] || 0) + h.durationMs / 60000;
  }

  // Top artists / songs
  const artistCounts: Record<string, number> = {};
  const songCounts: Record<string, { title: string; count: number }> = {};
  for (const h of history) {
    if (h.artist) artistCounts[h.artist] = (artistCounts[h.artist] || 0) + 1;
    songCounts[h.videoId] = { title: h.title, count: (songCounts[h.videoId]?.count || 0) + 1 };
  }

  const topArtists = Object.entries(artistCounts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([artist, count]) => ({ artist, count }));
  const topSongs = Object.values(songCounts).sort((a, b) => b.count - a.count).slice(0, 5);

  return NextResponse.json({
    analytics,
    weekly: Object.entries(weekly).map(([week, minutes]) => ({ week, minutes: Math.round(minutes) })).sort((a, b) => a.week.localeCompare(b.week)),
    topArtists,
    topSongs,
  });
}
