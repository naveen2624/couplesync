"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Music2, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { PlaylistEditor } from "@/components/playlists/PlaylistEditor";

type Playlist = {
  id: string;
  name: string;
  description: string | null;
  coverImage: string | null;
  songs: { id: string; videoId: string; title: string; thumbnail: string; duration: number }[];
};

const SUGGESTIONS = ["Love Songs", "Road Trip", "Late Night Calls", "Study Together", "Anniversary Playlist"];

export function PlaylistGrid() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/playlists");
    const data = await res.json();
    if (res.ok) setPlaylists(data.playlists);
  }

  useEffect(() => {
    load();
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    await fetch("/api/playlists", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() }),
    });
    setName("");
    setCreateOpen(false);
    load();
  }

  async function remove(id: string) {
    await fetch(`/api/playlists/${id}`, { method: "DELETE" });
    load();
  }

  const active = playlists.find((p) => p.id === activeId);

  return (
    <div className="flex flex-col gap-4">
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogTrigger asChild>
          <Button className="self-end">
            <Plus className="h-4 w-4" /> New playlist
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create a playlist</DialogTitle>
          </DialogHeader>
          <form onSubmit={create} className="flex flex-col gap-3">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Playlist name" required />
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setName(s)}
                  className="rounded-full border border-white/10 px-2.5 py-1 text-xs text-muted hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
            <Button type="submit">Create</Button>
          </form>
        </DialogContent>
      </Dialog>

      {playlists.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 p-8 text-center text-muted">
            <Music2 className="h-6 w-6" />
            <p>No playlists yet. Try &ldquo;Love Songs&rdquo; or &ldquo;Road Trip&rdquo;.</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {playlists.map((p) => (
          <Card key={p.id} className="group relative cursor-pointer overflow-hidden" onClick={() => setActiveId(p.id)}>
            <div className="relative aspect-square w-full bg-couple-gradient-soft">
              {p.songs[0] ? (
                <Image src={p.songs[0].thumbnail} alt={p.name} fill className="object-cover" sizes="200px" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Music2 className="h-8 w-8 text-white/40" />
                </div>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  remove(p.id);
                }}
                className="absolute right-2 top-2 rounded-full bg-black/50 p-1.5 opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="h-3.5 w-3.5 text-white" />
              </button>
            </div>
            <CardContent className="p-3">
              <p className="truncate text-sm font-medium text-white">{p.name}</p>
              <p className="text-xs text-muted">{p.songs.length} songs</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {active && (
        <PlaylistEditor
          open={Boolean(active)}
          onOpenChange={(o) => !o && setActiveId(null)}
          playlistId={active.id}
          name={active.name}
          songs={active.songs}
          onSongsChanged={load}
        />
      )}
    </div>
  );
}
