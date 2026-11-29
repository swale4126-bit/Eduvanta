// AI Tutor Mobile API Service — RAG Citations, Streaming & Conversations

import { apiClient, resolveApiBaseUrl } from './apiClient';

export interface RetrievedCitation {
  sourceTextbook: string;
  unitNumber?: number;
  chapterTitle: string;
  topicTitle: string;
  pageNumber: number;
  endPageNumber: number;
  excerpt: string;
  relevanceScore?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LearningContext {
  grade?: number | string;
  stream?: string;
  subject?: string;
  chapterTitle?: string;
  topicTitle?: string;
  lessonTitle?: string;
  sourceRef?: string;
  questionPrompt?: string;
  userAnswer?: string;
  correctAnswer?: string;
  explanation?: string;
}

export interface ChatResponse {
  role: 'assistant';
  content: string;
  model: string;
  citations?: RetrievedCitation[];
}

export interface ConversationItem {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  _count?: { messages: number };
  messages?: Array<{
    id: string;
    role: 'user' | 'assistant';
    content: string;
    sourceCitations?: RetrievedCitation[];
    createdAt: string;
  }>;
}

export interface SimplifyExplanationResponse {
  questionId: string;
  verifiedAnswerLabel: string | null;
  originalExplanation: string;
  simplifiedExplanation: string;
  model: string;
}

export const aiApi = {
  /**
   * Batch message request (returns answer and MoE citations)
   */
  sendMessage: async (
    messages: ChatMessage[],
    context?: LearningContext,
    conversationId?: string
  ): Promise<ChatResponse> => {
    try {
      const res = await apiClient.post<{ success: boolean; data: ChatResponse }>('/ai/chat', {
        messages,
        context,
        conversationId,
      });
      return res.data.data;
    } catch {
      // Local offline fallback
      const latest = messages[messages.length - 1]?.content || '';
      return {
        role: 'assistant',
        content: `I received your question: "${latest}". You are currently offline or cannot reach the Eduvanta AI server. Please check your network connection or try again.`,
        model: 'offline-fallback',
        citations: [],
      };
    }
  },

  /**
   * Conversation Management
   */
  listConversations: async (): Promise<ConversationItem[]> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: ConversationItem[] }>('/ai/conversations');
      return res.data.data || [];
    } catch {
      return [];
    }
  },

  createConversation: async (title?: string, subjectId?: string): Promise<ConversationItem> => {
    const res = await apiClient.post<{ success: boolean; data: ConversationItem }>('/ai/conversations', {
      title,
      subjectId,
    });
    return res.data.data;
  },

  getConversation: async (id: string): Promise<ConversationItem> => {
    const res = await apiClient.get<{ success: boolean; data: ConversationItem }>(`/ai/conversations/${id}`);
    return res.data.data;
  },

  deleteConversation: async (id: string): Promise<void> => {
    await apiClient.delete(`/ai/conversations/${id}`);
  },

  /**
   * Layer C (§5): AI-Assisted simplification of a verified official explanation.
   */
  simplifyExplanation: async (questionId: string): Promise<SimplifyExplanationResponse> => {
    const res = await apiClient.post<{ success: boolean; data: SimplifyExplanationResponse }>(
      '/ai/simplify-explanation',
      { questionId }
    );
    return res.data.data;
  },

  /**
   * Transcribe student voice audio to English text
   */
  transcribeAudio: async (
    audioBase64: string,
    mimeType?: string,
    context?: { grade?: number | string; subject?: string }
  ): Promise<{ transcript: string; confidence: number; model: string }> => {
    const res = await apiClient.post<{
      success: boolean;
      data: { transcript: string; confidence: number; model: string };
    }>('/ai/transcribe', {
      audioBase64,
      mimeType: mimeType || 'audio/m4a',
      context,
    });
    return res.data.data;
  },
};
