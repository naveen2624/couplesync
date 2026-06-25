"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDuration } from "@/lib/utils";
import type { YoutubeResult } from "@/lib/youtube";

export function AddSongDialog({ roomCode, onAdded }: { roomCode: string; onAdded: () => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YoutubeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return setError(data.error);
    setResults(data.results);
  }

  async function addSong(song: YoutubeResult) {
    setAddingId(song.videoId);
    await fetch(`/api/rooms/${roomCode}/queue`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId: song.videoId, title: song.title, thumbnail: song.thumbnail, duration: song.duration }),
    });
    setAddingId(null);
    onAdded();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Add song
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Add a song</DialogTitle>
        </DialogHeader>
        <form onSubmit={search} className="flex gap-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search songs, artists, playlists…" />
          <Button type="submit" size="icon" disabled={loading}>
            <Search className="h-4 w-4" />
          </Button>
        </form>

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        <div className="mt-4 flex max-h-80 flex-col gap-2 overflow-y-auto">
          {loading &&
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}

          {!loading &&
            results.map((song) => (
              <button
                key={song.videoId}
                onClick={() => addSong(song)}
                disabled={addingId === song.videoId}
                className="flex items-center gap-3 rounded-xl2 p-2 text-left hover:bg-white/5 disabled:opacity-50"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
                  <Image src={song.thumbnail} alt={song.title} fill className="object-cover" sizes="48px" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{song.title}</p>
                  <p className="truncate text-xs text-muted">
                    {song.channelTitle} {song.duration ? `· ${formatDuration(song.duration)}` : ""}
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-pink-soft" />
              </button>
            ))}

          {!loading && results.length === 0 && query && <p className="text-sm text-muted">No results yet — try searching above.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
