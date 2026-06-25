"use client";

import { Play, Pause, SkipBack, SkipForward, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PlayerControls({
  isPlaying,
  loopQueue,
  onPlayPause,
  onNext,
  onPrevious,
  onToggleLoop,
  disabled,
}: {
  isPlaying: boolean;
  loopQueue: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrevious: () => void;
  onToggleLoop: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-center gap-3">
      <Button variant="ghost" size="icon" onClick={onPrevious} disabled={disabled} aria-label="Previous">
        <SkipBack className="h-5 w-5" />
      </Button>
      <Button size="icon" className="h-14 w-14" onClick={onPlayPause} disabled={disabled} aria-label={isPlaying ? "Pause" : "Play"}>
        {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={onNext} disabled={disabled} aria-label="Next">
        <SkipForward className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onToggleLoop} aria-label="Toggle loop queue">
        <Repeat className={cn("h-4 w-4", loopQueue ? "text-pink" : "text-white/40")} />
      </Button>
    </div>
  );
}
