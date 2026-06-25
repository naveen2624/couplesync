"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Room,
  RoomEvent,
  Track,
  createLocalAudioTrack,
  type RemoteParticipant,
  type LocalParticipant,
} from "livekit-client";
import { getSocket } from "@/lib/socket";

export function useVoiceChat(roomCode: string, userId: string | undefined) {
  const roomRef = useRef<Room | null>(null);
  const [connected, setConnected] = useState(false);
  const [muted, setMuted] = useState(false);
  const [deafened, setDeafened] = useState(false);
  const [speakingIds, setSpeakingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const join = useCallback(async () => {
    try {
      const res = await fetch("/api/livekit/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not get a voice chat token");

      // Echo cancellation + noise suppression are requested via standard
      // Web Audio constraints — LiveKit forwards these to getUserMedia.
      const room = new Room({
        audioCaptureDefaults: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      roomRef.current = room;

      room.on(RoomEvent.ActiveSpeakersChanged, (speakers) => {
        setSpeakingIds(new Set(speakers.map((s) => s.identity)));
        const socket = getSocket();
        speakers.forEach((s) =>
          socket.emit("voice:speaking", { roomCode, userId: s.identity, speaking: true })
        );
      });

      room.on(RoomEvent.Disconnected, () => setConnected(false));

      await room.connect(data.url, data.token);
      const localTrack = await createLocalAudioTrack({ echoCancellation: true, noiseSuppression: true });
      await room.localParticipant.publishTrack(localTrack);

      setConnected(true);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Could not join voice chat");
    }
  }, [roomCode]);

  const leave = useCallback(async () => {
    await roomRef.current?.disconnect();
    roomRef.current = null;
    setConnected(false);
  }, []);

  const toggleMute = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    const next = !muted;
    room.localParticipant.setMicrophoneEnabled(!next);
    setMuted(next);
    if (userId) getSocket().emit("voice:mute", { roomCode, userId, muted: next });
  }, [muted, roomCode, userId]);

  const toggleDeafen = useCallback(() => {
    const room = roomRef.current;
    if (!room) return;
    const next = !deafened;
    room.remoteParticipants.forEach((p: RemoteParticipant) => {
      p.audioTrackPublications.forEach((pub) => {
        if (pub.track) pub.track.attachedElements.forEach((el) => (el.muted = next));
      });
    });
    setDeafened(next);
  }, [deafened]);

  useEffect(() => {
    return () => {
      roomRef.current?.disconnect();
    };
  }, []);

  return { connected, muted, deafened, speakingIds, error, join, leave, toggleMute, toggleDeafen };
}
