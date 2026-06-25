import { create } from "zustand";

interface UiState {
  chatOpen: boolean;
  toggleChat: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  chatOpen: false,
  toggleChat: () => set((s) => ({ chatOpen: !s.chatOpen })),
}));
