// AI Tutor Tab Screen — Live Conversational Socratic Tutor
// Module 17: AI Tutor Integration

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { aiApi } from '../../src/services/api/aiApi';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { createTutorScreenStyles } from './tutor.styles';

const SUGGESTIONS = [
  '📐 Explain Newton\'s second law with examples',
  '⚗️ How do covalent bonds form in molecules?',
  '🧮 Solve: If f(x) = 2x² + 3x – 5, find f(4)',
  '🌍 What caused the 1974 Ethiopian Revolution?',
];

export default function TutorScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createTutorScreenStyles(theme), [theme]);

  const {
    messages,
    activeContext,
    isLoading,
    addMessage,
    setLoading,
    setActiveContext,
    clearChat,
  } = useAiTutorStore();

  const [input, setInput] = useState('');
  const scrollRef = useRef<any>(null);

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, [messages.length, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    // 1. Add user message
    addMessage({ role: 'user', content: text });
    setInput('');
    setLoading(true);

    try {
      // 2. Prepare conversation payload for Gemini AI Gateway
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      historyPayload.push({ role: 'user', content: text });

      // 3. Call backend AI gateway with curriculum context
      const aiResponse = await aiApi.sendMessage(
        historyPayload,
        activeContext || undefined
      );

      // 4. Add AI response to conversation
      addMessage({
        role: 'assistant',
        content: aiResponse.content,
      });
    } catch {
      addMessage({
        role: 'assistant',
        content: 'I encountered an issue connecting to the AI Gateway. Please verify your connection or try asking again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmClear = () => {
    Alert.alert(
      'Clear Conversation?',
      'This will remove the current chat messages and reset the AI session.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear', style: 'destructive', onPress: clearChat },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingHorizontal: theme.spacing.screenPadding }]}>
        <View style={styles.headerRow}>
          <View style={styles.headerIconContainer}>
            <Text style={styles.headerIcon}>🤖</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.screenTitle}>Eduvanta AI Tutor</Text>
            <Text style={styles.screenSubtitle}>Powered by Gemini · Socratic Curriculum Guidance</Text>
          </View>
          {messages.length > 0 && (
            <Pressable
              onPress={handleConfirmClear}
              accessibilityRole="button"
              accessibilityLabel="Clear chat conversation"
              style={{ padding: theme.spacing.xs }}
            >
              <Text style={{ fontSize: 18 }}>🗑️</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Active Academic Context Banner */}
      {activeContext && (
        <View style={styles.contextBanner}>
          <Text style={styles.contextBannerText} numberOfLines={1}>
            🎯 Reviewing: {activeContext.lessonTitle || activeContext.topicTitle || activeContext.subject || 'Academic Lesson'}
          </Text>
          <Pressable
            style={styles.contextBannerDismiss}
            onPress={() => setActiveContext(null)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss curriculum context"
          >
            <Text style={{ color: theme.colors.primary, fontWeight: '700' }}>✕</Text>
          </Pressable>
        </View>
      )}

      {/* Chat Messages */}
      <ScrollView
        ref={scrollRef}
        style={styles.messagesContainer}
        contentContainerStyle={[
          styles.messagesContent,
          messages.length === 0 && { flex: 1 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          /* Welcoming Empty State with Ethiopian Curriculum Suggestions */
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeEmoji}>🎓</Text>
            <Text style={styles.welcomeTitle}>Ask your AI Tutor anything</Text>
            <Text style={styles.welcomeSubtitle}>
              I can explain difficult concepts, solve practice problems step-by-step, and clarify Ethiopian national exam topics.
            </Text>

            <View style={styles.suggestionsGrid}>
              {SUGGESTIONS.map((suggestion, idx) => (
                <Pressable
                  key={idx}
                  style={styles.suggestionChip}
                  onPress={() => {
                    const cleanText = suggestion.replace(/^[^\s]+\s/, '');
                    handleSendMessage(cleanText);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={suggestion}
                >
                  <Text style={styles.suggestionText}>{suggestion}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          messages.map((message) => {
            const isUser = message.role === 'user';

            return (
              <View
                key={message.id}
                style={[
                  styles.messageBubble,
                  isUser ? styles.userBubble : styles.aiBubble,
                ]}
              >
                {isUser ? (
                  <Text style={styles.userBubbleText}>{message.content}</Text>
                ) : (
                  <LessonContentRenderer
                    content={message.content}
                    theme={theme}
                    fontSize="medium"
                  />
                )}
              </View>
            );
          })
        )}

        {/* Typing indicator */}
        {isLoading && (
          <View
            style={[
              styles.messageBubble,
              styles.aiBubble,
              { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
            ]}
          >
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text style={{ ...theme.typography.caption, color: theme.colors.textSecondary }}>
              Eduvanta AI is formulating a step-by-step explanation…
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Field & Send Button */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.inputField}
          placeholder="Ask a question about your subject…"
          placeholderTextColor={theme.colors.textMuted}
          value={input}
          onChangeText={setInput}
          multiline
          maxLength={1000}
        />

        <Pressable
          style={[
            styles.sendButton,
            (!input.trim() || isLoading) && styles.sendButtonDisabled,
          ]}
          onPress={() => handleSendMessage()}
          disabled={!input.trim() || isLoading}
          accessibilityRole="button"
          accessibilityLabel="Send question to AI Tutor"
        >
          <Text style={styles.sendIcon}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
