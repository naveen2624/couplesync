import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/layout/AppShell";
import { CoupleHeader } from "@/components/dashboard/CoupleHeader";
import { ActiveRoomCard } from "@/components/dashboard/ActiveRoomCard";
import { PartnerStatusCard } from "@/components/dashboard/PartnerStatusCard";
import { RecentlyPlayed } from "@/components/dashboard/RecentlyPlayed";
import { SharedFavoritesPreview } from "@/components/dashboard/SharedFavoritesPreview";
import { MemoriesPreview } from "@/components/dashboard/MemoriesPreview";
import { QuickActions } from "@/components/dashboard/QuickActions";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/");
  const userId = (session.user as any).id as string;

  const couple = await prisma.couple.findFirst({
    where: { OR: [{ userAId: userId }, { userBId: userId }] },
    include: { userA: true, userB: true },
  });
  if (!couple) redirect("/pair");
  if (!couple.userBId) redirect("/pair");

  const partner = couple.userAId === userId ? couple.userB : couple.userA;
  const me = couple.userAId === userId ? couple.userA : couple.userB!;

  const [activeRoom, recent, sharedFavorites, memories] = await Promise.all([
    prisma.room.findFirst({ where: { coupleId: couple.id, isActive: true }, orderBy: { updatedAt: "desc" } }),
    prisma.listeningHistory.findMany({ where: { coupleId: couple.id }, orderBy: { playedAt: "desc" }, take: 8 }),
    prisma.sharedFavorite.findMany({ where: { coupleId: couple.id }, orderBy: { favoritedAt: "desc" }, take: 6 }),
    prisma.memory.findMany({ where: { coupleId: couple.id }, orderBy: { createdAt: "desc" }, take: 3 }),
  ]);

  return (
    <AppShell>
      <div className="flex flex-col gap-5">
        <CoupleHeader userA={me} userB={partner} anniversaryDate={couple.anniversaryDate} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <ActiveRoomCard room={activeRoom ? { code: activeRoom.code, name: activeRoom.name } : null} />
          <PartnerStatusCard
            partner={partner ? { id: partner.id, name: partner.name, image: partner.image, status: partner.status } : null}
          />
        </div>

        <QuickActions />

        <RecentlyPlayed items={recent.map((r) => ({ videoId: r.videoId, title: r.title, artist: r.artist, thumbnail: r.thumbnail }))} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SharedFavoritesPreview items={sharedFavorites.map((f) => ({ videoId: f.videoId, title: f.title, thumbnail: f.thumbnail }))} />
          <MemoriesPreview items={memories.map((m) => ({ id: m.id, songTitle: m.songTitle, text: m.text }))} />
        </div>
      </div>
    </AppShell>
  );
}
