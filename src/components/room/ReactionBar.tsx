"use client";

import { getSocket } from "@/lib/socket";
import { REACTION_EMOJIS } from "@/lib/constants";

export function ReactionBar({ roomCode, userId }: { roomCode: string; userId: string }) {
  function sendReaction(emoji: string) {
    getSocket().emit("reaction:send", { roomCode, userId, emoji });
  }

  return (
    <div className="glass flex items-center justify-center gap-1 rounded-full px-3 py-2">
      {REACTION_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          onClick={() => sendReaction(emoji)}
          className="rounded-full p-1.5 text-xl transition-transform hover:scale-125 active:scale-95"
          aria-label={`React with ${emoji}`}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
