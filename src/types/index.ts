export type PresenceStatus =
  | "ONLINE" | "OFFLINE" | "LISTENING" | "IN_ROOM" | "VOICE_ACTIVE" | "IDLE" | "TYPING";

export type QueueItemDTO = {
  id: string;
  videoId: string;
  title: string;
  thumbnail: string;
  duration: number;
  position: number;
  addedById: string;
};

export type RoomStateDTO = {
  id: string;
  code: string;
  name: string;
  isPlaying: boolean;
  positionMs: number;
  loopQueue: boolean;
  currentSong: QueueItemDTO | null;
  queue: QueueItemDTO[];
};

export type ChatMessageDTO = {
  id: string;
  senderId: string;
  content: string;
  gifUrl?: string | null;
  replyToId?: string | null;
  createdAt: string;
  reactions: { emoji: string; userId: string }[];
  readBy: string[];
};

export type PartnerPresenceDTO = {
  userId: string;
  status: PresenceStatus;
  lastSeenAt: string;
};
