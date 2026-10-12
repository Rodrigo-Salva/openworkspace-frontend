import { create } from 'zustand';

interface UiState {
  isSidebarOpen: boolean;
  isSearchModalOpen: boolean;
  isAiChatOpen: boolean;
  isQuickNotesOpen: boolean;
  toggleSidebar: () => void;
  setSearchModalOpen: (open: boolean) => void;
  toggleAiChat: () => void;
  toggleQuickNotes: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSidebarOpen: true,
  isSearchModalOpen: false,
  isAiChatOpen: false,
  isQuickNotesOpen: false,

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSearchModalOpen: (open) => set({ isSearchModalOpen: open }),
  toggleAiChat: () => set((state) => ({ isAiChatOpen: !state.isAiChatOpen })),
  toggleQuickNotes: () => set((state) => ({ isQuickNotesOpen: !state.isQuickNotesOpen })),
}));
