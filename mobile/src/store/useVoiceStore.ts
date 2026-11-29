// Global Voice State Store — Coordinates TTS Audio Across Eduvanta
// Module 17: Voice Interaction & Audio Processing

import { create } from 'zustand';
import { speechService, SpeechRate } from '../services/voice/speechService';

interface VoiceState {
  activeSpeechId: string | null;
  isSpeaking: boolean;
  rate: SpeechRate;
  initialize: () => Promise<void>;
  setRate: (rate: SpeechRate) => Promise<void>;
  cycleRate: () => Promise<SpeechRate>;
  playSpeech: (id: string, text: string) => Promise<void>;
  stopSpeech: () => Promise<void>;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  activeSpeechId: null,
  isSpeaking: false,
  rate: 1.0,

  initialize: async () => {
    const savedRate = await speechService.getRate();
    set({ rate: savedRate });
  },

  setRate: async (rate: SpeechRate) => {
    await speechService.setRate(rate);
    set({ rate });
  },

  cycleRate: async () => {
    const current = get().rate;
    let next: SpeechRate = 1.0;
    if (current === 1.0) next = 1.25;
    else if (current === 1.25) next = 0.75;
    else next = 1.0;

    await get().setRate(next);
    return next;
  },

  playSpeech: async (id: string, text: string) => {
    const { activeSpeechId, isSpeaking, stopSpeech, rate } = get();

    // If currently speaking this exact item, toggle off (stop)
    if (activeSpeechId === id && isSpeaking) {
      await stopSpeech();
      return;
    }

    // If speaking something else, stop it first
    if (isSpeaking) {
      await speechService.stop();
    }

    set({ activeSpeechId: id, isSpeaking: true });

    await speechService.speak(text, {
      rate,
      onDone: () => {
        if (get().activeSpeechId === id) {
          set({ activeSpeechId: null, isSpeaking: false });
        }
      },
      onStopped: () => {
        if (get().activeSpeechId === id) {
          set({ activeSpeechId: null, isSpeaking: false });
        }
      },
      onError: (err) => {
        console.warn('Speech playback error:', err);
        if (get().activeSpeechId === id) {
          set({ activeSpeechId: null, isSpeaking: false });
        }
      },
    });
  },

  stopSpeech: async () => {
    await speechService.stop();
    set({ activeSpeechId: null, isSpeaking: false });
  },
}));
