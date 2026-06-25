"use client";

import { useEffect, useState } from "react";
import { Heart, Music2, ListMusic, Mic2, Sparkles, CalendarHeart } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

type Event = { id: string; type: string; title: string; description: string | null; occurredAt: string };

const ICONS: Record<string, any> = {
  PAIRED: Heart,
  FIRST_SONG: Music2,
  FIRST_PLAYLIST: ListMusic,
  FIRST_VOICE_SESSION: Mic2,
  ANNIVERSARY: CalendarHeart,
  MEMORY_ADDED: Sparkles,
  CUSTOM: Sparkles,
};

export function Timeline() {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    fetch("/api/timeline")
      .then((r) => r.json())
      .then((d) => setEvents(d.events || []));
  }, []);

  if (events.length === 0) {
    return <p className="text-sm text-muted">Your timeline will fill up as you pair, play your first song, and build memories together.</p>;
  }

  return (
    <div className="relative flex flex-col gap-6 pl-6">
      <div className="absolute bottom-2 left-[9px] top-2 w-px bg-couple-gradient opacity-40" />
      {events.map((e) => {
        const Icon = ICONS[e.type] || Sparkles;
        return (
          <div key={e.id} className="relative">
            <div className="absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full bg-couple-gradient">
              <Icon className="h-3 w-3 text-white" />
            </div>
            <p className="text-sm font-semibold text-white">{e.title}</p>
            {e.description && <p className="text-sm text-muted">{e.description}</p>}
            <p className="text-[11px] text-muted/70">{formatRelativeTime(e.occurredAt)}</p>
          </div>
        );
      })}
    </div>
  );
}
