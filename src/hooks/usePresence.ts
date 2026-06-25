"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import type { PresenceStatus } from "@/types";

export function usePresence(partnerId?: string | null) {
  const [status, setStatus] = useState<PresenceStatus>("OFFLINE");

  useEffect(() => {
    if (!partnerId) return;
    const socket = getSocket();

    function onUpdate(payload: { userId: string; status: PresenceStatus }) {
      if (payload.userId === partnerId) setStatus(payload.status);
    }
    function onJoined(payload: { userId: string }) {
      if (payload.userId === partnerId) setStatus("IN_ROOM");
    }
    function onLeft(payload: { userId: string }) {
      if (payload.userId === partnerId) setStatus("ONLINE");
    }

    socket.on("presence:update", onUpdate);
    socket.on("presence:partner-joined", onJoined);
    socket.on("presence:partner-left", onLeft);

    return () => {
      socket.off("presence:update", onUpdate);
      socket.off("presence:partner-joined", onJoined);
      socket.off("presence:partner-left", onLeft);
    };
  }, [partnerId]);

  return status;
}
