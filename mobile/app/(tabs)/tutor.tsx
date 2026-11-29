// AI Tutor Tab Screen — Grounded Socratic Tutor with MoE Citations & History
// Module 16: AI Gateway and Knowledge Retrieval Pipeline

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAiTutorStore } from '../../src/store/useAiTutorStore';
import { useVoiceStore } from '../../src/store/useVoiceStore';
import { useWorkspaceStore } from '../../src/store/useWorkspaceStore';
import { aiApi, ConversationItem, RetrievedCitation } from '../../src/services/api/aiApi';
import { LessonContentRenderer } from '../../src/components/content/LessonContentRenderer';
import { VoicePlayer } from '../../src/components/common/VoicePlayer';
import { createTutorScreenStyles } from './tutor.styles';

const SUGGESTIONS = [
  '📐 How does Newton second law explain acceleration?',
  '⚗️ What is the difference between covalent and ionic bonds?',
  '🧮 How do I calculate pH in an acid-base titration?',
  '🌍 What caused the 1974 Ethiopian Revolution?',
];

const VOICE_PROMPTS = [
  { label: 'Explain Newton’s laws of motion with simple examples', icon: 'speedometer-outline', subject: 'Physics' },
  { label: 'How do I balance chemical equations step by step?', icon: 'flask-outline', subject: 'Chemistry' },
  { label: 'What is photosynthesis and how does it produce glucose?', icon: 'leaf-outline', subject: 'Biology' },
  { label: 'Explain the quadratic formula with an easy example', icon: 'calculator-outline', subject: 'Mathematics' },
  { label: 'Give me a university entrance exam practice question', icon: 'ribbon-outline', subject: 'Exam Practice' },
];

export default function TutorScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createTutorScreenStyles(theme), [theme]);

  const {
    messages,
    activeContext,
    isLoading,
    currentConversationId,
    conversations,
    addMessage,
    setLoading,
    setActiveContext,
    setCurrentConversationId,
    setConversations,
    loadConversation,
    clearChat,
  } = useAiTutorStore();

  const [input, setInput] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const scrollRef = useRef<any>(null);

  // Stop speech when unmounting or leaving the screen
  useEffect(() => {
    return () => {
      useVoiceStore.getState().stopSpeech();
    };
  }, []);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, [messages.length, isLoading]);

  // Load conversation list on mount
  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      setLoadingHistory(true);
      const list = await aiApi.listConversations();
      setConversations(list);
    } catch {
      // Ignore if offline
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleStartNewChat = async () => {
    try {
      const newConv = await aiApi.createConversation('New Learning Chat');
      setCurrentConversationId(newConv.id);
      clearChat();
      setShowHistoryModal(false);
      fetchConversations();
    } catch {
      clearChat();
      setShowHistoryModal(false);
    }
  };

  const handleSelectConversation = async (conv: ConversationItem) => {
    try {
      setShowHistoryModal(false);
      const fullConv = await aiApi.getConversation(conv.id);
      loadConversation(fullConv);
    } catch {
      Alert.alert('Notice', 'Unable to load conversation details.');
    }
  };

  const handleDeleteConversation = async (id: string) => {
    try {
      await aiApi.deleteConversation(id);
      if (currentConversationId === id) {
        clearChat();
      }
      fetchConversations();
    } catch {
      Alert.alert('Notice', 'Unable to delete conversation.');
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || isLoading) return;

    // 1. Add user message
    addMessage({ role: 'user', content: text });
    setInput('');
    setLoading(true);

    try {
      // Ensure we have an active conversation ID in PostgreSQL
      let activeConvId = currentConversationId;
      if (!activeConvId) {
        try {
          const shortTitle = text.slice(0, 40);
          const created = await aiApi.createConversation(shortTitle);
          activeConvId = created.id;
          setCurrentConversationId(created.id);
        } catch {
          // Continue in guest mode if network is offline
        }
      }

      // 2. Prepare conversation payload for Gemini AI Gateway
      const historyPayload = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      historyPayload.push({ role: 'user', content: text });

      // 3. Call backend AI gateway with RAG curriculum context
      const aiResponse = await aiApi.sendMessage(
        historyPayload,
        activeContext || undefined,
        activeConvId || undefined
      );

      // 4. Add AI response with verified citations
      addMessage({
        role: 'assistant',
        content: aiResponse.content,
        citations: aiResponse.citations,
      });

      fetchConversations();
    } catch {
      addMessage({
        role: 'assistant',
        content: 'I had trouble connecting to the Eduvanta AI server. Please check your connection or try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmClear = () => {
    Alert.alert(
      'Clear Current Chat?',
      'This will clear the current messages on your screen.',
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
            <Text style={styles.screenSubtitle}>Curriculum-Grounded · Simple Explanations</Text>
          </View>

          {/* Past Chats Button */}
          <Pressable
            onPress={() => setShowHistoryModal(true)}
            accessibilityRole="button"
            accessibilityLabel="View previous chat topics"
            style={{ padding: theme.spacing.xs, marginRight: 4 }}
          >
            <Text style={{ fontSize: 20 }}>💬</Text>
          </Pressable>

          {messages.length > 0 && (
            <Pressable
              onPress={handleConfirmClear}
              accessibilityRole="button"
              accessibilityLabel="Clear current chat"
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
            🎯 Reviewing: {activeContext.lessonTitle || activeContext.topicTitle || activeContext.subject || 'School Lesson'}
          </Text>
          <Pressable
            style={styles.contextBannerDismiss}
            onPress={() => setActiveContext(null)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss lesson context"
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
              I explain school lessons step by step in simple English and cite your official textbooks.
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
                  <View>
                    <View style={styles.aiMessageHeader}>
                      <View style={styles.aiBadgeRow}>
                        <Ionicons name="sparkles" size={13} color={theme.colors.primary} />
                        <Text style={styles.aiBadgeText}>Eduvanta AI</Text>
                      </View>
                      <VoicePlayer compact id={message.id} text={message.content} />
                    </View>

                    <LessonContentRenderer
                      content={message.content}
                      theme={theme}
                      fontSize="medium"
                    />

                    {/* Official MoE Textbook Citation Cards */}
                    {message.citations && message.citations.length > 0 && (
                      <View style={styles.citationBox}>
                        <View style={styles.citationHeader}>
                          <Text style={{ fontSize: 13 }}>📖</Text>
                          <Text style={styles.citationTitle}>
                            Official MoE Textbook Reference
                          </Text>
                        </View>
                        {message.citations.map((c, i) => (
                          <View key={i} style={{ marginTop: 2 }}>
                            <Text style={styles.citationTitle}>
                              {c.sourceTextbook} {c.unitNumber ? `(Unit ${c.unitNumber})` : ''}
                            </Text>
                            <Text style={styles.citationPages}>
                              Topic: "{c.topicTitle}" • Pages {c.pageNumber}–{c.endPageNumber}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}

                    {/* Action Bar: Save to Personal Workspace */}
                    <View
                      style={{
                        flexDirection: 'row',
                        gap: 8,
                        marginTop: 10,
                        paddingTop: 8,
                        borderTopWidth: 1,
                        borderTopColor: theme.colors.surfaceSubtle,
                      }}
                    >
                      <Pressable
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                          backgroundColor: theme.colors.surfaceSubtle,
                          paddingHorizontal: 8,
                          paddingVertical: 5,
                          borderRadius: 6,
                        }}
                        onPress={() => {
                          const topic =
                            activeContext?.topicTitle || activeContext?.subject || 'AI Tutor Note';
                          useWorkspaceStore.getState().addNote({
                            title: `Tutor: ${topic}`,
                            content: message.content,
                            subjectName: activeContext?.subject || 'General',
                            isAiGen: true,
                          });
                          Alert.alert('Saved to Workspace', 'Explanation saved to your Study Notes!');
                        }}
                      >
                        <Text style={{ fontSize: 11 }}>📝</Text>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '600',
                            color: theme.colors.textPrimary,
                          }}
                        >
                          Save Note
                        </Text>
                      </Pressable>

                      <Pressable
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 4,
                          backgroundColor: theme.colors.surfaceSubtle,
                          paddingHorizontal: 8,
                          paddingVertical: 5,
                          borderRadius: 6,
                        }}
                        onPress={() => {
                          const topic =
                            activeContext?.topicTitle || activeContext?.subject || 'Key Concept';
                          useWorkspaceStore.getState().addFlashcard({
                            frontText: `Concept from AI Tutor: ${topic}`,
                            backText:
                              message.content.slice(0, 300) +
                              (message.content.length > 300 ? '...' : ''),
                            subjectName: activeContext?.subject || 'General',
                          });
                          Alert.alert(
                            'Flashcard Created',
                            'Added to your SM-2 spaced repetition deck!'
                          );
                        }}
                      >
                        <Text style={{ fontSize: 11 }}>🗂️</Text>
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: '600',
                            color: theme.colors.textPrimary,
                          }}
                        >
                          Save Card
                        </Text>
                      </Pressable>
                    </View>
                  </View>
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
              Eduvanta AI is checking your textbook and writing an easy explanation…
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Input Field, Mic Button & Send Button */}
      <View style={styles.inputBar}>
        <TouchableOpacity
          style={styles.micButton}
          onPress={() => setShowVoiceModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Choose or speak voice question"
          activeOpacity={0.7}
        >
          <Ionicons name="mic-outline" size={20} color={theme.colors.primary} />
        </TouchableOpacity>

        <TextInput
          style={styles.inputField}
          placeholder="Ask a question about your lesson…"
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

      {/* Voice Question Prompt Modal */}
      <Modal
        visible={showVoiceModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowVoiceModal(false)}
      >
        <View style={styles.voiceModalBackdrop}>
          <View style={styles.voiceModalCard}>
            <View style={styles.voiceModalHeader}>
              <View>
                <Text style={styles.voiceModalTitle}>Ask with Voice 🎙️</Text>
                <Text style={styles.voiceModalSubtitle}>
                  Tap any question to ask your AI tutor instantly.
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setShowVoiceModal(false)}
                accessibilityRole="button"
                accessibilityLabel="Close voice modal"
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={26} color={theme.colors.textMuted} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.voicePromptList} showsVerticalScrollIndicator={false}>
              {VOICE_PROMPTS.map((prompt, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={styles.voicePromptItem}
                  onPress={() => {
                    setShowVoiceModal(false);
                    handleSendMessage(prompt.label);
                  }}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={prompt.label}
                >
                  <View style={styles.voicePromptIconContainer}>
                    <Ionicons name={prompt.icon as any} size={18} color={theme.colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.voicePromptText}>{prompt.label}</Text>
                    <Text style={{ fontSize: 11, color: theme.colors.textMuted, marginTop: 2 }}>
                      {prompt.subject}
                    </Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={theme.colors.primary} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Conversation History Modal */}
      <Modal
        visible={showHistoryModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={styles.historyDrawer}>
          <View style={styles.historyModalContent}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyTitle}>Past Learning Chats</Text>
              <Pressable onPress={() => setShowHistoryModal(false)}>
                <Text style={{ fontSize: 18, color: theme.colors.textSecondary, fontWeight: '700' }}>✕</Text>
              </Pressable>
            </View>

            {/* Start New Chat Button */}
            <Pressable style={styles.newChatBtn} onPress={handleStartNewChat}>
              <Text style={styles.newChatBtnText}>+ Start a New Chat</Text>
            </Pressable>

            {/* Conversation List */}
            <ScrollView style={{ maxHeight: 350 }}>
              {loadingHistory ? (
                <ActivityIndicator size="small" color={theme.colors.primary} style={{ marginVertical: 20 }} />
              ) : conversations.length === 0 ? (
                <Text style={{ textAlign: 'center', color: theme.colors.textMuted, marginVertical: 24 }}>
                  No previous chats yet. Ask a question to begin!
                </Text>
              ) : (
                conversations.map((c) => {
                  const isActive = c.id === currentConversationId;
                  return (
                    <Pressable
                      key={c.id}
                      style={[styles.conversationRow, isActive && styles.conversationRowActive]}
                      onPress={() => handleSelectConversation(c)}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <Text style={styles.conversationItemTitle} numberOfLines={1}>
                          {c.title}
                        </Text>
                        <Text style={styles.conversationItemDate}>
                          {new Date(c.updatedAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Pressable
                        onPress={() => handleDeleteConversation(c.id)}
                        hitSlop={8}
                      >
                        <Text style={{ fontSize: 14 }}>🗑️</Text>
                      </Pressable>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
