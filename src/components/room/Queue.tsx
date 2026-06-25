"use client";

import Image from "next/image";
import { ChevronUp, ChevronDown, X, Shuffle, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDuration } from "@/lib/utils";
import type { QueueItemDTO } from "@/types";

export function Queue({
  queue,
  roomCode,
  onChanged,
}: {
  queue: QueueItemDTO[];
  roomCode: string;
  onChanged: () => void;
}) {
  async function patch(body: any) {
    await fetch(`/api/rooms/${roomCode}/queue`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    onChanged();
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-white/80">Up next ({queue.length})</p>
        <button onClick={() => patch({ action: "shuffle" })} className="flex items-center gap-1 text-xs text-muted hover:text-white">
          <Shuffle className="h-3.5 w-3.5" /> Shuffle
        </button>
      </div>

      {queue.length === 0 && <p className="text-sm text-muted">Queue is empty — add a song to keep the music going.</p>}

      {queue.map((item, i) => (
        <div key={item.id} className="flex items-center gap-3 rounded-xl2 border border-white/8 p-2.5">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg">
            <Image src={item.thumbnail} alt={item.title} fill className="object-cover" sizes="40px" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-white">{item.title}</p>
            <p className="text-xs text-muted">{formatDuration(item.duration)}</p>
          </div>
          <div className="flex items-center gap-0.5">
            <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === 0} onClick={() => patch({ action: "move", queueItemId: item.id, direction: "up" })}>
              <ChevronUp className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" disabled={i === queue.length - 1} onClick={() => patch({ action: "move", queueItemId: item.id, direction: "down" })}>
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => patch({ action: "vote-skip", queueItemId: item.id })} aria-label="Vote to skip">
              <ThumbsDown className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => patch({ action: "remove", queueItemId: item.id })} aria-label="Remove">
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
