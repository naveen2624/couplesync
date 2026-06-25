"use client";

import { useEffect, useRef } from "react";
import { getSocket } from "@/lib/socket";
import { useRoomStore } from "@/store/roomStore";

export type PlayerHandle = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number) => void;
  getCurrentTime: () => number;
};

/**
 * Joins the room's socket channel and keeps the local YouTube player in
 * lock-step with whatever the partner's player just did. Both devices play
 * the video locally via the YouTube iframe API — only the *events*
 * (play/pause/seek/next/previous) travel over the wire, never audio/video.
 */
export function useRoomSync(roomCode: string, userId: string | undefined, playerRef: React.RefObject<PlayerHandle | null>) {
  const setPlaying = useRoomStore((s) => s.setPlaying);
  const setPosition = useRoomStore((s) => s.setPosition);
  const ignoreNextRef = useRef(false);

  useEffect(() => {
    if (!roomCode || !userId) return;
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    socket.emit("room:join", { roomCode, userId });

    function onAction(action: any) {
      const player = playerRef.current;
      if (!player) return;
      ignoreNextRef.current = true;

      switch (action.type) {
        case "play":
          player.seekTo(action.positionMs / 1000);
          player.playVideo();
          setPlaying(true);
          break;
        case "pause":
          player.pauseVideo();
          setPosition(action.positionMs);
          setPlaying(false);
          break;
        case "seek":
          player.seekTo(action.positionMs / 1000);
          setPosition(action.positionMs);
          break;
      }
    }

    socket.on("sync:action", onAction);
    return () => {
      socket.off("sync:action", onAction);
    };
  }, [roomCode, userId, playerRef, setPlaying, setPosition]);

  function broadcast(action: { type: string; positionMs?: number; songId?: string }) {
    const socket = getSocket();
    socket.emit("sync:action", { roomCode, action });
  }

  return { broadcast };
}
