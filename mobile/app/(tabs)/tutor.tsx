// AI Tutor Tab Screen — Chat Interface Foundation

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useThemeStore } from '../../src/store/useThemeStore';
import { createTutorScreenStyles } from './tutor.styles';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  '📐 Explain Newton\'s second law with examples',
  '⚗️ How do covalent bonds form in molecules?',
  '🧮 Solve: If f(x) = 2x² + 3x – 5, find f(4)',
  '🌍 What caused the 1974 Ethiopian Revolution?',
];

export default function TutorScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createTutorScreenStyles(theme), [theme]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    // Placeholder AI response (Module 17 will wire real AI gateway)
    const aiMsg: Message = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: `I received your question: "${trimmed}"\n\nThe AI Tutor backend integration will be implemented in Module 17. Stay tuned!`,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInput('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSuggestion = (text: string) => {
    setInput(text.replace(/^[^\s]+\s/, ''));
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
          <View>
            <Text style={styles.screenTitle}>AI Tutor</Text>
            <Text style={styles.screenSubtitle}>Powered by Gemini · Source-grounded answers</Text>
          </View>
        </View>
      </View>

      {/* Messages Area */}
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
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeEmoji}>✨</Text>
            <Text style={styles.welcomeTitle}>What would you like to learn today?</Text>
            <Text style={styles.welcomeSubtitle}>
              Ask any question about your curriculum subjects. I'll explain step by step using approved educational resources.
            </Text>
            <View style={styles.suggestionsGrid}>
              {SUGGESTIONS.map((s, i) => (
                <Pressable
                  key={i}
                  style={styles.suggestionChip}
                  onPress={() => handleSuggestion(s)}
                  accessibilityRole="button"
                  accessibilityLabel={s}
                >
                  <Text style={styles.suggestionText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.role === 'user' ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text
                style={
                  msg.role === 'user' ? styles.userBubbleText : styles.aiBubbleText
                }
              >
                {msg.content}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* Attachment quick actions */}
      <View style={styles.attachmentRow}>
        {[{ icon: '📷', label: 'Image' }, { icon: '📄', label: 'Document' }].map((item) => (
          <Pressable
            key={item.label}
            style={styles.attachmentChip}
            accessibilityRole="button"
            accessibilityLabel={`Attach ${item.label}`}
          >
            <Text style={styles.attachmentIcon}>{item.icon}</Text>
            <Text style={styles.attachmentLabel}>{item.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.inputField}
          value={input}
          onChangeText={setInput}
          placeholder="Ask an educational question…"
          placeholderTextColor={theme.colors.textMuted}
          multiline
          returnKeyType="default"
          accessibilityLabel="Type your question"
        />
        <Pressable
          style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!input.trim()}
          accessibilityRole="button"
          accessibilityLabel="Send message"
        >
          <Text style={styles.sendIcon}>➤</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
