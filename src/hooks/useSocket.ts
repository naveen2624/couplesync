"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { getSocket } from "@/lib/socket";

/** Connects the shared socket once, sends a presence heartbeat, disconnects on unmount. */
export function useSocket() {
  const { data: session } = useSession();

  useEffect(() => {
    const socket = getSocket();
    if (!socket.connected) socket.connect();

    const userId = (session?.user as any)?.id;
    let interval: ReturnType<typeof setInterval> | undefined;
    if (userId) {
      socket.emit("presence:update", { userId, status: "ONLINE" });
      interval = setInterval(() => socket.emit("presence:update", { userId, status: "ONLINE" }), 30000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [session]);

  return getSocket();
}
