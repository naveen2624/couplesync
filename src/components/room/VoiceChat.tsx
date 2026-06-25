"use client";

import { Mic, MicOff, PhoneOff, Phone, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVoiceChat } from "@/hooks/useVoiceChat";
import { cn } from "@/lib/utils";

export function VoiceChat({
  roomCode,
  userId,
  myName,
  partnerName,
}: {
  roomCode: string;
  userId: string | undefined;
  myName: string;
  partnerName: string;
}) {
  const { connected, muted, deafened, speakingIds, error, join, leave, toggleMute, toggleDeafen } = useVoiceChat(roomCode, userId);

  return (
    <div className="glass flex items-center justify-between rounded-xl2 p-3">
      <div className="flex items-center gap-3 text-sm">
        <span className={cn("flex items-center gap-1.5", speakingIds.has(userId || "") && "text-pink")}>
          <Mic className="h-3.5 w-3.5" /> {myName} {speakingIds.has(userId || "") && "Speaking"}
        </span>
        <span className="text-white/30">·</span>
        <span className={cn("flex items-center gap-1.5 text-muted")}>
          {partnerName} {connected ? "(in call)" : ""}
        </span>
      </div>

      <div className="flex items-center gap-2">
        {connected ? (
          <>
            <Button variant="ghost" size="icon" onClick={toggleMute} aria-label="Toggle mute">
              {muted ? <MicOff className="h-4 w-4 text-red-400" /> : <Mic className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={toggleDeafen} aria-label="Toggle deafen">
              {deafened ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Button variant="destructive" size="icon" onClick={leave} aria-label="Leave voice chat">
              <PhoneOff className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <Button size="sm" onClick={join}>
            <Phone className="h-4 w-4" /> Join voice
          </Button>
        )}
      </div>
      {error && <p className="absolute mt-12 text-xs text-red-400">{error}</p>}
    </div>
  );
}
