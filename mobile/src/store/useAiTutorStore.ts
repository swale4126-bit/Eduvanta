// AI Tutor Chat State Store

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LearningContext } from '../services/api/aiApi';

export interface StoredMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface AiTutorState {
  messages: StoredMessage[];
  activeContext: LearningContext | null;
  isLoading: boolean;

  addMessage: (msg: { role: 'user' | 'assistant'; content: string }) => StoredMessage;
  setLoading: (loading: boolean) => void;
  setActiveContext: (context: LearningContext | null) => void;
  clearChat: () => void;
}

export const useAiTutorStore = create<AiTutorState>()(
  persist(
    (set, get) => ({
      messages: [],
      activeContext: null,
      isLoading: false,

      addMessage: ({ role, content }) => {
        const newMsg: StoredMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          role,
          content,
          timestamp: Date.now(),
        };

        set((state) => ({
          messages: [...state.messages, newMsg],
        }));

        return newMsg;
      },

      setLoading: (loading: boolean) => set({ isLoading: loading }),

      setActiveContext: (context: LearningContext | null) => set({ activeContext: context }),

      clearChat: () => set({ messages: [], activeContext: null }),
    }),
    {
      name: 'eduvanta-ai-tutor-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        messages: state.messages.slice(-30), // keep latest 30 messages in storage
        activeContext: state.activeContext,
      }),
    }
  )
);
