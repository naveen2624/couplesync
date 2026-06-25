"use client";

import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

/** Singleton Socket.IO client connected to the standalone realtime server (server/socket-server.ts). */
export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4001", {
      autoConnect: false,
      transports: ["websocket"],
    });
  }
  return socket;
}

export type SyncEvent =
  | { type: "play"; positionMs: number; songId: string }
  | { type: "pause"; positionMs: number }
  | { type: "seek"; positionMs: number }
  | { type: "next" }
  | { type: "previous" }
  | { type: "queue-update" };
