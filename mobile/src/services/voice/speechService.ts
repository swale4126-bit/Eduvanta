// Mobile Speech Service — Offline Text-to-Speech Engine
// Module 17: Voice Interaction & Audio Processing

import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SpeechRate = 0.75 | 1.0 | 1.25;

const STORAGE_KEY_RATE = '@eduvanta_speech_rate';
const DEFAULT_RATE: SpeechRate = 1.0;

/**
 * Cleans markdown formatting, citations, and special symbols so speech sounds clear and natural
 */
export function cleanTextForSpeech(rawText: string): string {
  if (!rawText) return '';

  return (
    rawText
      // Remove citation tags and brackets like [MoE Grade 11 Physics...]
      .replace(/\[(?:Source|MoE|Textbook)[^\]]*\]/gi, '')
      // Remove markdown links [text](url) -> text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      // Remove markdown bold and italics
      .replace(/(\*\*|\*|__|_)(.*?)\1/g, '$2')
      // Remove markdown headers #, ##, ###
      .replace(/^#{1,6}\s+/gm, '')
      // Remove code blocks and inline code
      .replace(/```[\s\S]*?```/g, '')
      .replace(/`([^`]+)`/g, '$1')
      // Remove bullet points and dashes
      .replace(/^[\s*-+]\s+/gm, '')
      // Replace math and scientific symbols with spoken English words
      .replace(/\s*\+\s*/g, ' plus ')
      .replace(/\s*-\s*/g, ' minus ')
      .replace(/\s*[×*]\s*/g, ' times ')
      .replace(/\s*[\/÷]\s*/g, ' divided by ')
      .replace(/\s*=\s*/g, ' equals ')
      .replace(/\s*>\s*/g, ' is greater than ')
      .replace(/\s*<\s*/g, ' is less than ')
      // Normalize spaces and clean up
      .replace(/\s+/g, ' ')
      .trim()
  );
}

class SpeechService {
  private currentRate: SpeechRate = DEFAULT_RATE;
  private rateInitialized = false;

  async initRate(): Promise<SpeechRate> {
    if (this.rateInitialized) return this.currentRate;
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY_RATE);
      if (saved) {
        const parsed = parseFloat(saved);
        if (parsed === 0.75 || parsed === 1.0 || parsed === 1.25) {
          this.currentRate = parsed as SpeechRate;
        }
      }
    } catch {
      // Use default rate on read error
    }
    this.rateInitialized = true;
    return this.currentRate;
  }

  async getRate(): Promise<SpeechRate> {
    return this.initRate();
  }

  async setRate(rate: SpeechRate): Promise<void> {
    this.currentRate = rate;
    try {
      await AsyncStorage.setItem(STORAGE_KEY_RATE, rate.toString());
    } catch {
      // Ignore storage write error
    }
  }

  /**
   * Speaks text using local on-device TTS engine
   */
  async speak(
    text: string,
    options?: {
      rate?: SpeechRate;
      onDone?: () => void;
      onStopped?: () => void;
      onError?: (err: Error) => void;
    }
  ): Promise<void> {
    const cleanText = cleanTextForSpeech(text);
    if (!cleanText) {
      options?.onDone?.();
      return;
    }

    // Stop any ongoing speech first
    await this.stop();

    const rate = options?.rate ?? (await this.getRate());

    try {
      Speech.speak(cleanText, {
        language: 'en-US',
        rate,
        pitch: 1.0,
        onDone: () => {
          options?.onDone?.();
        },
        onStopped: () => {
          options?.onStopped?.();
        },
        onError: (err) => {
          options?.onError?.(new Error(String(err)));
        },
      });
    } catch (err: any) {
      options?.onError?.(err instanceof Error ? err : new Error(String(err)));
    }
  }

  /**
   * Stops any currently active speech immediately
   */
  async stop(): Promise<void> {
    try {
      const speaking = await Speech.isSpeakingAsync();
      if (speaking) {
        await Speech.stop();
      }
    } catch {
      // Ignore cleanup error
    }
  }

  /**
   * Returns true if TTS is currently producing sound
   */
  async isSpeaking(): Promise<boolean> {
    try {
      return await Speech.isSpeakingAsync();
    } catch {
      return false;
    }
  }
}

export const speechService = new SpeechService();
