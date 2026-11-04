// AI Tutor Mobile API Service

import { apiClient } from './apiClient';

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
}

export const aiApi = {
  sendMessage: async (
    messages: ChatMessage[],
    context?: LearningContext
  ): Promise<ChatResponse> => {
    try {
      const res = await apiClient.post<{ success: boolean; data: ChatResponse }>('/ai/chat', {
        messages,
        context,
      });
      return res.data.data;
    } catch {
      // Local offline fallback
      const latest = messages[messages.length - 1]?.content || '';
      return {
        role: 'assistant',
        content: `I received your question: "${latest}". You are currently offline or cannot reach the Eduvanta AI server. Please check your network connection or verify your server is running.`,
        model: 'offline-fallback',
      };
    }
  },
};
