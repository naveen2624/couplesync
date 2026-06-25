"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent } from "@/components/ui/card";
import { formatRelativeTime } from "@/lib/utils";

type Memory = {
  id: string;
  songTitle: string;
  artist: string | null;
  thumbnail: string;
  text: string;
  createdAt: string;
  createdBy: { name: string | null };
};

export default function MemoriesPage() {
  const [memories, setMemories] = useState<Memory[]>([]);

  useEffect(() => {
    fetch("/api/memories")
      .then((r) => r.json())
      .then((d) => setMemories(d.memories || []));
  }, []);

  async function remove(id: string) {
    await fetch(`/api/memories/${id}`, { method: "DELETE" });
    setMemories((prev) => prev.filter((m) => m.id !== id));
  }

  return (
    <AppShell>
      <h1 className="mb-4 font-display text-2xl font-bold">Memories</h1>

      {memories.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center text-muted">
            <Sparkles className="h-6 w-6" />
            <p>Attach a memory to a song while listening together in a room.</p>
          </CardContent>
        </Card>
      )}

      <div className="flex flex-col gap-3">
        {memories.map((m) => (
          <Card key={m.id} className="group flex items-center gap-3 p-3">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl2">
              <Image src={m.thumbnail} alt={m.songTitle} fill className="object-cover" sizes="56px" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-pink-soft">{m.songTitle}</p>
              <p className="mt-0.5 text-sm text-white/85">&ldquo;{m.text}&rdquo;</p>
              <p className="mt-1 text-[11px] text-muted">
                {m.createdBy.name} · {formatRelativeTime(m.createdAt)}
              </p>
            </div>
            <button onClick={() => remove(m.id)} className="opacity-0 transition-opacity group-hover:opacity-100">
              <Trash2 className="h-4 w-4 text-white/50" />
            </button>
          </Card>
        ))}
      </div>
    </AppShell>
  );
}
