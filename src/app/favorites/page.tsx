"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";

type Fav = { videoId: string; title: string; artist: string | null; thumbnail: string; playCount: number; createdAt?: string; favoritedAt?: string };

export default function FavoritesPage() {
  const [mine, setMine] = useState<Fav[]>([]);
  const [shared, setShared] = useState<Fav[]>([]);
  const [sort, setSort] = useState<"recent" | "played">("recent");

  useEffect(() => {
    fetch("/api/favorites")
      .then((r) => r.json())
      .then((d) => {
        setMine(d.mine || []);
        setShared(d.shared || []);
      });
  }, []);

  async function removeFavorite(videoId: string) {
    await fetch("/api/favorites", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ videoId }) });
    setMine((prev) => prev.filter((f) => f.videoId !== videoId));
  }

  function sorted(list: Fav[]) {
    return [...list].sort((a, b) => {
      if (sort === "played") return b.playCount - a.playCount;
      const ad = new Date(a.favoritedAt || a.createdAt || 0).getTime();
      const bd = new Date(b.favoritedAt || b.createdAt || 0).getTime();
      return bd - ad;
    });
  }

  return (
    <AppShell>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Favorites</h1>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as any)}
          className="glass rounded-full px-3 py-1.5 text-xs text-white"
        >
          <option value="recent">Recently favorited</option>
          <option value="played">Most played</option>
        </select>
      </div>

      <Tabs defaultValue="shared">
        <TabsList>
          <TabsTrigger value="shared">Our Favorite Songs ❤️</TabsTrigger>
          <TabsTrigger value="mine">My Favorites</TabsTrigger>
        </TabsList>

        <TabsContent value="shared">
          <FavGrid items={sorted(shared)} />
        </TabsContent>
        <TabsContent value="mine">
          <FavGrid items={sorted(mine)} onRemove={removeFavorite} />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}

function FavGrid({ items, onRemove }: { items: Fav[]; onRemove?: (videoId: string) => void }) {
  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-2 p-8 text-center text-muted">
          <Heart className="h-6 w-6" />
          <p>No favorites here yet.</p>
        </CardContent>
      </Card>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((f) => (
        <Card key={f.videoId} className="group relative overflow-hidden">
          <div className="relative aspect-square w-full">
            <Image src={f.thumbnail} alt={f.title} fill className="object-cover" sizes="160px" />
            {onRemove && (
              <button onClick={() => onRemove(f.videoId)} className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                <Trash2 className="h-3.5 w-3.5 text-white" />
              </button>
            )}
          </div>
          <CardContent className="p-2.5">
            <p className="truncate text-xs font-medium text-white">{f.title}</p>
            {f.playCount > 0 && <p className="text-[11px] text-muted">{f.playCount} plays</p>}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
