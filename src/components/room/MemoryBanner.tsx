"use client";

import { useEffect, useState } from "react";
import { Sparkles, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Memory = { id: string; text: string; createdBy: { name: string | null } };

export function MemoryBanner({
  videoId,
  songTitle,
  artist,
  thumbnail,
}: {
  videoId: string | null;
  songTitle: string;
  artist?: string | null;
  thumbnail: string;
}) {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!videoId) return setMemories([]);
    fetch(`/api/memories?videoId=${videoId}`)
      .then((r) => r.json())
      .then((d) => setMemories(d.memories || []));
  }, [videoId]);

  async function addMemory(e: React.FormEvent) {
    e.preventDefault();
    if (!videoId || !text.trim()) return;
    setSaving(true);
    const res = await fetch("/api/memories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ videoId, songTitle, artist, thumbnail, text: text.trim() }),
    });
    const data = await res.json();
    setSaving(false);
    if (res.ok) {
      setMemories((prev) => [data.memory, ...prev]);
      setText("");
      setOpen(false);
    }
  }

  if (!videoId) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl2 border border-pink/20 bg-pink/5 px-4 py-2.5">
      <div className="flex items-center gap-2 text-sm">
        <Sparkles className="h-4 w-4 shrink-0 text-pink-soft" />
        {memories.length > 0 ? (
          <p className="text-white/90">&ldquo;{memories[0].text}&rdquo;</p>
        ) : (
          <p className="text-muted">No memory attached to this song yet.</p>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm">
            <Plus className="h-3.5 w-3.5" /> Memory
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Attach a memory</DialogTitle>
          </DialogHeader>
          <form onSubmit={addMemory} className="flex flex-col gap-3">
            <p className="text-sm text-muted">{songTitle}</p>
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="This was the first song we listened to together ❤️"
              required
            />
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save memory"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
