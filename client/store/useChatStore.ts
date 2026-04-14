// Zustand chat store stub.
import { create } from 'zustand';
import type { Message } from '../types/chat';

interface ChatState {
  messages: Message[];
  addMessage: (message: Message) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  reset: () => set({ messages: [] }),
}));
