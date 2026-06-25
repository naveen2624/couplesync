import { create } from "zustand";
import type { QueueItemDTO } from "@/types";

interface RoomState {
  roomCode: string | null;
  currentSong: QueueItemDTO | null;
  queue: QueueItemDTO[];
  isPlaying: boolean;
  positionMs: number;
  loopQueue: boolean;
  partnerOnline: boolean;
  partnerSpeaking: boolean;

  setRoomCode: (code: string | null) => void;
  setQueue: (queue: QueueItemDTO[]) => void;
  setCurrentSong: (song: QueueItemDTO | null) => void;
  setPlaying: (playing: boolean) => void;
  setPosition: (ms: number) => void;
  setLoop: (loop: boolean) => void;
  setPartnerOnline: (online: boolean) => void;
  setPartnerSpeaking: (speaking: boolean) => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  roomCode: null,
  currentSong: null,
  queue: [],
  isPlaying: false,
  positionMs: 0,
  loopQueue: false,
  partnerOnline: false,
  partnerSpeaking: false,

  setRoomCode: (roomCode) => set({ roomCode }),
  setQueue: (queue) => set({ queue }),
  setCurrentSong: (currentSong) => set({ currentSong }),
  setPlaying: (isPlaying) => set({ isPlaying }),
  setPosition: (positionMs) => set({ positionMs }),
  setLoop: (loopQueue) => set({ loopQueue }),
  setPartnerOnline: (partnerOnline) => set({ partnerOnline }),
  setPartnerSpeaking: (partnerSpeaking) => set({ partnerSpeaking }),
}));
