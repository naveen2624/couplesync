"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Navbar } from "@/components/layout/Navbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { RoomHeader } from "@/components/room/RoomHeader";
import { YouTubePlayer } from "@/components/room/YouTubePlayer";
import { PlayerControls } from "@/components/room/PlayerControls";
import { Queue } from "@/components/room/Queue";
import { AddSongDialog } from "@/components/room/AddSongDialog";
import { ChatPanel } from "@/components/room/ChatPanel";
import { VoiceChat } from "@/components/room/VoiceChat";
import { VoiceNoteRecorder } from "@/components/room/VoiceNoteRecorder";
import { ReactionBar } from "@/components/room/ReactionBar";
import { ReactionOverlay } from "@/components/room/ReactionOverlay";
import { MemoryBanner } from "@/components/room/MemoryBanner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useRoomSync, type PlayerHandle } from "@/hooks/useRoomSync";
import { getSocket } from "@/lib/socket";
import type { RoomStateDTO } from "@/types";

export default function RoomPage() {
  const params = useParams<{ code: string }>();
  const code = (params.code || "").toUpperCase();
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id as string | undefined;

  const [room, setRoom] = useState<RoomStateDTO | null>(null);
  const [coupleId, setCoupleId] = useState<string>("");
  const [partner, setPartner] = useState<{ id: string; name: string | null } | null>(null);
  const [partnerOnline, setPartnerOnline] = useState(false);

  const playerRef = useRef<PlayerHandle>(null);
  const ignoreNextRef = useRef(false);

  const refetchRoom = useCallback(async () => {
    const res = await fetch(`/api/rooms/${code}`);
    const data = await res.json();
    if (res.ok) {
      setRoom({
        id: data.room.id,
        code: data.room.code,
        name: data.room.name,
        isPlaying: data.room.isPlaying,
        positionMs: data.room.positionMs,
        loopQueue: data.room.loopQueue,
        currentSong: data.room.currentSong,
        queue: data.room.queue,
      });
      const couple = data.room.couple;
      setCoupleId(couple.id);
      const other = couple.userAId === userId ? couple.userB : couple.userA;
      if (other) setPartner({ id: other.id, name: other.name });
    }
  }, [code, userId]);

  useEffect(() => {
    if (userId) refetchRoom();
  }, [userId, refetchRoom]);

  const { broadcast } = useRoomSync(code, userId, playerRef);

  // Partner-triggered queue/track changes (add/remove/shuffle/next/previous) all funnel here.
  useEffect(() => {
    const socket = getSocket();
    function onQueueUpdate() {
      refetchRoom();
    }
    function onPresenceRoom(payload: { online: string[] }) {
      setPartnerOnline(Boolean(partner && payload.online.includes(partner.id)));
    }
    function onJoined(payload: { userId: string }) {
      if (payload.userId === partner?.id) setPartnerOnline(true);
    }
    function onLeft(payload: { userId: string }) {
      if (payload.userId === partner?.id) setPartnerOnline(false);
    }
    socket.on("queue:update", onQueueUpdate);
    socket.on("presence:room", onPresenceRoom);
    socket.on("presence:partner-joined", onJoined);
    socket.on("presence:partner-left", onLeft);
    return () => {
      socket.off("queue:update", onQueueUpdate);
      socket.off("presence:room", onPresenceRoom);
      socket.off("presence:partner-joined", onJoined);
      socket.off("presence:partner-left", onLeft);
    };
  }, [refetchRoom, partner]);

  function notifyQueueChanged() {
    refetchRoom();
    getSocket().emit("queue:update", { roomCode: code });
  }

  function handlePlayPause() {
    const player = playerRef.current;
    if (!player) return;
    if (room?.isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }

  async function handleAdvance(direction: "next" | "previous") {
    await fetch(`/api/rooms/${code}/advance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ direction }),
    });
    notifyQueueChanged();
  }

  async function handleToggleLoop() {
    if (!room) return;
    await fetch(`/api/rooms/${code}/queue`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "set-loop", loopQueue: !room.loopQueue }),
    });
    notifyQueueChanged();
  }

  if (!room || !userId) {
    return (
      <div className="flex min-h-screen items-center justify-center text-muted">Loading room…</div>
    );
  }

  return (
    <div className="relative min-h-screen pb-28">
      <Navbar />
      <main className="relative mx-auto max-w-3xl px-4 pt-6">
        <ReactionOverlay />
        <div className="flex flex-col gap-5">
          <RoomHeader name={room.name} code={room.code} partnerOnline={partnerOnline} />

          <YouTubePlayer
            ref={playerRef}
            videoId={room.currentSong?.videoId ?? null}
            ignoreNextRef={ignoreNextRef}
            onLocalPlay={(positionMs) => broadcast({ type: "play", positionMs, songId: room.currentSong?.id })}
            onLocalPause={(positionMs) => broadcast({ type: "pause", positionMs })}
            onEnded={() => handleAdvance("next")}
          />

          {room.currentSong && (
            <MemoryBanner
              videoId={room.currentSong.videoId}
              songTitle={room.currentSong.title}
              thumbnail={room.currentSong.thumbnail}
            />
          )}

          <PlayerControls
            isPlaying={room.isPlaying}
            loopQueue={room.loopQueue}
            onPlayPause={handlePlayPause}
            onNext={() => handleAdvance("next")}
            onPrevious={() => handleAdvance("previous")}
            onToggleLoop={handleToggleLoop}
            disabled={!room.currentSong}
          />

          <ReactionBar roomCode={code} userId={userId} />

          <VoiceChat roomCode={code} userId={userId} myName={session?.user?.name || "You"} partnerName={partner?.name || "Partner"} />

          <Tabs defaultValue="queue">
            <TabsList>
              <TabsTrigger value="queue">Queue</TabsTrigger>
              <TabsTrigger value="chat">Chat</TabsTrigger>
            </TabsList>
            <TabsContent value="queue">
              <div className="mb-3 flex justify-end">
                <AddSongDialog roomCode={code} onAdded={notifyQueueChanged} />
              </div>
              <Queue queue={room.queue} roomCode={code} onChanged={notifyQueueChanged} />
            </TabsContent>
            <TabsContent value="chat">
              <div className="glass flex h-[420px] flex-col rounded-xl3">
                <ChatPanel roomCode={code} coupleId={coupleId} roomId={room.id} userId={userId} />
              </div>
              <div className="mt-3 flex justify-center">
                <VoiceNoteRecorder roomId={room.id} roomCode={code} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
