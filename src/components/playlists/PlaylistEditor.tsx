"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, Plus, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
import type { YoutubeResult } from "@/lib/youtube";

type PlaylistSong = { id: string; videoId: string; title: string; thumbnail: string; duration: number };

export function PlaylistEditor({
  open,
  onOpenChange,
  playlistId,
  name,
  songs,
  onSongsChanged,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  playlistId: string;
  name: string;
  songs: PlaylistSong[];
  onSongsChanged: () => void;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<YoutubeResult[]>([]);
  const [loading, setLoading] = useState(false);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    const res = await fetch(`/api/youtube/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();
    setLoading(false);
    if (res.ok) setResults(data.results);
  }

  async function addSong(song: YoutubeResult) {
    await fetch(`/api/playlists/${playlistId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add-song", ...song }),
    });
    onSongsChanged();
  }

  async function removeSong(songId: string) {
    await fetch(`/api/playlists/${playlistId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "remove-song", songId }),
    });
    onSongsChanged();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
        </DialogHeader>

        <div className="mb-3 flex max-h-40 flex-col gap-1.5 overflow-y-auto">
          {songs.length === 0 && <p className="text-sm text-muted">No songs yet — search below to add some.</p>}
          {songs.map((s) => (
            <div key={s.id} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-white/5">
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md">
                <Image src={s.thumbnail} alt={s.title} fill className="object-cover" sizes="36px" />
              </div>
              <p className="flex-1 truncate text-sm">{s.title}</p>
              <span className="text-xs text-muted">{formatDuration(s.duration)}</span>
              <button onClick={() => removeSong(s.id)}>
                <X className="h-3.5 w-3.5 text-white/50" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={search} className="flex gap-2">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search to add a song…" />
          <Button type="submit" size="icon" disabled={loading}>
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-3 flex max-h-48 flex-col gap-1.5 overflow-y-auto">
          {results.map((song) => (
            <button key={song.videoId} onClick={() => addSong(song)} className="flex items-center gap-2 rounded-lg p-1.5 text-left hover:bg-white/5">
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md">
                <Image src={song.thumbnail} alt={song.title} fill className="object-cover" sizes="36px" />
              </div>
              <p className="flex-1 truncate text-sm">{song.title}</p>
              <Plus className="h-3.5 w-3.5 text-pink-soft" />
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
