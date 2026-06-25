export const REACTION_EMOJIS = ["❤️", "🥰", "😘", "🔥", "🎉", "😭"] as const;

export const PRESENCE_LABELS: Record<string, string> = {
  ONLINE: "Online",
  OFFLINE: "Offline",
  LISTENING: "Listening",
  IN_ROOM: "In Room",
  VOICE_ACTIVE: "In Voice Chat",
  IDLE: "Idle",
  TYPING: "Typing…",
};

export const PRESENCE_COLORS: Record<string, string> = {
  ONLINE: "bg-emerald-400",
  OFFLINE: "bg-zinc-500",
  LISTENING: "bg-pink-DEFAULT",
  IN_ROOM: "bg-purple-DEFAULT",
  VOICE_ACTIVE: "bg-blue-DEFAULT",
  IDLE: "bg-amber-400",
  TYPING: "bg-pink-soft",
};
