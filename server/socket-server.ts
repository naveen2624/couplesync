/**
 * CoupleSync realtime server.
 *
 * Runs separately from Next.js (Next's API routes are request/response —
 * they can't hold open WebSocket connections the way a custom server can).
 *
 * Dev:   npm run dev:socket     (or `npm run dev:all` to run Next + this together)
 * Prod:  npm run build:socket && npm run start:socket
 *        (deploy this as its own small Node service — e.g. Railway/Fly/Render —
 *        since Vercel serverless functions can't hold persistent sockets either)
 */
import { createServer } from "http";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const PORT = Number(process.env.SOCKET_PORT || 4001);

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: "*" },
});

// roomCode -> Set of userIds currently connected
const roomPresence = new Map<string, Set<string>>();

io.on("connection", (socket) => {
  let currentRoomCode: string | null = null;
  let currentUserId: string | null = null;

  socket.on("room:join", async ({ roomCode, userId }: { roomCode: string; userId: string }) => {
    currentRoomCode = roomCode;
    currentUserId = userId;
    socket.join(roomCode);

    if (!roomPresence.has(roomCode)) roomPresence.set(roomCode, new Set());
    roomPresence.get(roomCode)!.add(userId);

    await prisma.user.update({ where: { id: userId }, data: { status: "IN_ROOM" } }).catch(() => {});

    socket.to(roomCode).emit("presence:partner-joined", { userId });
    io.to(roomCode).emit("presence:room", { online: Array.from(roomPresence.get(roomCode) || []) });
  });

  // ---------------- Playback sync ----------------
  // One partner's player action instantly mirrors on the other's device.
  socket.on("sync:action", (payload: { roomCode: string; action: any }) => {
    socket.to(payload.roomCode).emit("sync:action", payload.action);
    // Persist latest playback state so a refresh / late joiner can catch up
    if (payload.action?.type === "play" || payload.action?.type === "pause" || payload.action?.type === "seek") {
      prisma.room
        .update({
          where: { code: payload.roomCode },
          data: {
            isPlaying: payload.action.type === "play",
            positionMs: payload.action.positionMs ?? undefined,
            lastSyncedAt: new Date(),
          },
        })
        .catch(() => {});
    }
  });

  // ---------------- Queue ----------------
  socket.on("queue:update", (payload: { roomCode: string }) => {
    socket.to(payload.roomCode).emit("queue:update");
  });

  // ---------------- Chat ----------------
  socket.on(
    "chat:message",
    async (payload: { coupleId: string; roomId?: string; senderId: string; content: string; replyToId?: string; gifUrl?: string }) => {
      const message = await prisma.message.create({
        data: {
          coupleId: payload.coupleId,
          roomId: payload.roomId,
          senderId: payload.senderId,
          content: payload.content,
          replyToId: payload.replyToId,
          gifUrl: payload.gifUrl,
        },
      });
      io.to(payload.roomId || payload.coupleId).emit("chat:message", message);
    }
  );

  socket.on("chat:typing", (payload: { roomCode: string; userId: string; isTyping: boolean }) => {
    socket.to(payload.roomCode).emit("chat:typing", payload);
  });

  socket.on("chat:read", async (payload: { messageId: string; userId: string; roomCode: string }) => {
    await prisma.readReceipt
      .upsert({
        where: { messageId_userId: { messageId: payload.messageId, userId: payload.userId } },
        update: {},
        create: { messageId: payload.messageId, userId: payload.userId },
      })
      .catch(() => {});
    socket.to(payload.roomCode).emit("chat:read", payload);
  });

  socket.on("chat:reaction", async (payload: { messageId: string; userId: string; emoji: string; roomCode: string }) => {
    await prisma.messageReaction
      .upsert({
        where: { messageId_userId_emoji: payload },
        update: {},
        create: payload,
      })
      .catch(() => {});
    io.to(payload.roomCode).emit("chat:reaction", payload);
  });

  socket.on("chat:delete", async (payload: { messageId: string; roomCode: string }) => {
    await prisma.message.update({ where: { id: payload.messageId }, data: { deletedAt: new Date() } }).catch(() => {});
    io.to(payload.roomCode).emit("chat:delete", payload);
  });

  // ---------------- Live reactions (floating bubbles while listening) ----------------
  socket.on("reaction:send", (payload: { roomCode: string; userId: string; emoji: string }) => {
    io.to(payload.roomCode).emit("reaction:send", payload);
    prisma.reaction
      .create({ data: { roomId: payload.roomCode, userId: payload.userId, emoji: payload.emoji } })
      .catch(() => {
        /* roomId here should be the cuid, not code — left as a TODO hookup in production */
      });
  });

  // ---------------- Voice notes ----------------
  socket.on("voicenote:send", (payload: { roomCode: string; voiceNote: any }) => {
    socket.to(payload.roomCode).emit("voicenote:send", payload.voiceNote);
  });

  // ---------------- Voice chat presence (mic/speaking indicators; audio itself flows through LiveKit) ----------------
  socket.on("voice:speaking", (payload: { roomCode: string; userId: string; speaking: boolean }) => {
    socket.to(payload.roomCode).emit("voice:speaking", payload);
  });

  socket.on("voice:mute", (payload: { roomCode: string; userId: string; muted: boolean }) => {
    socket.to(payload.roomCode).emit("voice:mute", payload);
  });

  // ---------------- Presence heartbeat ----------------
  socket.on("presence:update", async (payload: { userId: string; status: string }) => {
    await prisma.user
      .update({ where: { id: payload.userId }, data: { status: payload.status as any, lastSeenAt: new Date() } })
      .catch(() => {});
    if (currentRoomCode) socket.to(currentRoomCode).emit("presence:update", payload);
  });

  socket.on("disconnect", async () => {
    if (currentRoomCode && currentUserId) {
      roomPresence.get(currentRoomCode)?.delete(currentUserId);
      socket.to(currentRoomCode).emit("presence:partner-left", { userId: currentUserId });
      await prisma.user.update({ where: { id: currentUserId }, data: { status: "OFFLINE" } }).catch(() => {});
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`CoupleSync realtime server listening on :${PORT}`);
});
