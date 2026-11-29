// AI Tutor Chat State Store with Conversation Persistence & Citations

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LearningContext, RetrievedCitation, ConversationItem } from '../services/api/aiApi';

export interface StoredMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  citations?: RetrievedCitation[];
}

interface AiTutorState {
  messages: StoredMessage[];
  activeContext: LearningContext | null;
  isLoading: boolean;
  currentConversationId: string | null;
  conversations: ConversationItem[];

  addMessage: (msg: {
    role: 'user' | 'assistant';
    content: string;
    citations?: RetrievedCitation[];
  }) => StoredMessage;
  setLoading: (loading: boolean) => void;
  setActiveContext: (context: LearningContext | null) => void;
  setCurrentConversationId: (id: string | null) => void;
  setConversations: (list: ConversationItem[]) => void;
  loadConversation: (conv: ConversationItem) => void;
  clearChat: () => void;
}

export const useAiTutorStore = create<AiTutorState>()(
  persist(
    (set, get) => ({
      messages: [],
      activeContext: null,
      isLoading: false,
      currentConversationId: null,
      conversations: [],

      addMessage: ({ role, content, citations }) => {
        const newMsg: StoredMessage = {
          id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          role,
          content,
          timestamp: Date.now(),
          citations,
        };

        set((state) => ({
          messages: [...state.messages, newMsg],
        }));

        return newMsg;
      },

      setLoading: (loading: boolean) => set({ isLoading: loading }),

      setActiveContext: (context: LearningContext | null) => set({ activeContext: context }),

      setCurrentConversationId: (id: string | null) => set({ currentConversationId: id }),

      setConversations: (conversations: ConversationItem[]) => set({ conversations }),

      loadConversation: (conv: ConversationItem) => {
        const loadedMessages: StoredMessage[] = (conv.messages || []).map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.createdAt).getTime(),
          citations: m.sourceCitations,
        }));

        set({
          currentConversationId: conv.id,
          messages: loadedMessages,
          activeContext: null,
        });
      },

      clearChat: () => set({ messages: [], activeContext: null, currentConversationId: null }),
    }),
    {
      name: 'eduvanta-ai-tutor-state',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        messages: state.messages.slice(-30),
        activeContext: state.activeContext,
        currentConversationId: state.currentConversationId,
      }),
    }
  )
);
