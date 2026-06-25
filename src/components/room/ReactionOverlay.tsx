"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";

type FloatingReaction = { id: number; emoji: string; left: number };

/** Listens for live reactions and animates them floating up across the room view. */
export function ReactionOverlay() {
  const [bubbles, setBubbles] = useState<FloatingReaction[]>([]);

  useEffect(() => {
    const socket = getSocket();
    function onReaction(payload: { emoji: string }) {
      const id = Date.now() + Math.random();
      setBubbles((prev) => [...prev, { id, emoji: payload.emoji, left: 10 + Math.random() * 80 }]);
      setTimeout(() => setBubbles((prev) => prev.filter((b) => b.id !== id)), 2200);
    }
    socket.on("reaction:send", onReaction);
    return () => socket.off("reaction:send", onReaction);
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bubbles.map((b) => (
        <span
          key={b.id}
          className="absolute bottom-10 animate-reaction-float text-3xl"
          style={{ left: `${b.left}%` }}
        >
          {b.emoji}
        </span>
      ))}
    </div>
  );
}
