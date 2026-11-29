// Student Learning Workspace — Flashcards (SM-2), Study Notes & Daily Planner
// Module: Step 8 Student Learning Workspace

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useWorkspaceStore } from '../../src/store/useWorkspaceStore';
import { createWorkspaceStyles } from './index.styles';

const SUBJECT_LIST = [
  'ALL',
  'Physics',
  'Chemistry',
  'Biology',
  'Mathematics',
  'English',
  'Economics',
  'History',
  'Geography',
];

export default function StudentWorkspaceScreen() {
  const { theme } = useThemeStore();
  const styles = useMemo(() => createWorkspaceStyles(theme), [theme]);

  const {
    flashcards,
    notes,
    studyGoals,
    stats,
    isLoading,
    selectedSubjectFilter,
    setSelectedSubjectFilter,
    loadWorkspaceData,
    addFlashcard,
    reviewFlashcard,
    deleteFlashcard,
    generateAiFlashcards,
    addNote,
    deleteNote,
    addStudyGoal,
    updateStudyGoalProgress,
    toggleStudyGoal,
    deleteStudyGoal,
  } = useWorkspaceStore();

  const [activeTab, setActiveTab] = useState<'flashcards' | 'notes' | 'planner'>('flashcards');

  // Flashcard Review Session State
  const [currentReviewIndex, setCurrentReviewIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [inReviewMode, setInReviewMode] = useState(false);

  // Search & Filter
  const [noteSearch, setNoteSearch] = useState('');

  // Modals
  const [showAddCardModal, setShowAddCardModal] = useState(false);
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');
  const [newCardSubject, setNewCardSubject] = useState('Physics');

  const [showAiGenModal, setShowAiGenModal] = useState(false);
  const [aiTopicTitle, setAiTopicTitle] = useState('');
  const [aiSubject, setAiSubject] = useState('Physics');

  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteSubject, setNewNoteSubject] = useState('Physics');

  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalMinutes, setNewGoalMinutes] = useState('30');
  const [newGoalSubject, setNewGoalSubject] = useState('Physics');

  useEffect(() => {
    loadWorkspaceData();
  }, []);

  // Filtered Cards
  const filteredCards = useMemo(() => {
    return flashcards.filter((c) => {
      if (selectedSubjectFilter === 'ALL') return true;
      return c.subjectName?.toLowerCase() === selectedSubjectFilter.toLowerCase();
    });
  }, [flashcards, selectedSubjectFilter]);

  // Due Cards Queue for SM-2 Review
  const dueCards = useMemo(() => {
    const now = new Date();
    return filteredCards.filter((c) => new Date(c.nextReviewAt) <= now);
  }, [filteredCards]);

  const activeCard = dueCards[currentReviewIndex] || filteredCards[0];

  // Filtered Notes
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchSubject =
        selectedSubjectFilter === 'ALL' ||
        n.subjectName?.toLowerCase() === selectedSubjectFilter.toLowerCase();
      const matchSearch =
        !noteSearch.trim() ||
        n.title.toLowerCase().includes(noteSearch.toLowerCase()) ||
        n.content.toLowerCase().includes(noteSearch.toLowerCase());
      return matchSubject && matchSearch;
    });
  }, [notes, selectedSubjectFilter, noteSearch]);

  // Review Handlers
  const handleSm2Review = async (rating: number) => {
    if (!activeCard) return;

    await reviewFlashcard(activeCard.id, rating);
    setIsFlipped(false);

    if (currentReviewIndex + 1 < dueCards.length) {
      setCurrentReviewIndex((prev) => prev + 1);
    } else {
      Alert.alert(
        'Deck Complete! 🎉',
        'You have reviewed all due cards for this session. Excellent memory retention!'
      );
      setInReviewMode(false);
      setCurrentReviewIndex(0);
    }
  };

  // Create Handlers
  const handleCreateCard = async () => {
    if (!newCardFront.trim() || !newCardBack.trim()) {
      Alert.alert('Missing Fields', 'Please enter both question (front) and answer (back).');
      return;
    }
    await addFlashcard({
      frontText: newCardFront.trim(),
      backText: newCardBack.trim(),
      subjectName: newCardSubject,
    });
    setNewCardFront('');
    setNewCardBack('');
    setShowAddCardModal(false);
  };

  const handleGenerateAiCards = async () => {
    if (!aiTopicTitle.trim()) {
      Alert.alert('Topic Required', 'Please enter a topic title to generate cards.');
      return;
    }
    setShowAiGenModal(false);
    await generateAiFlashcards({
      topicTitle: aiTopicTitle.trim(),
      subjectName: aiSubject,
    });
    setAiTopicTitle('');
    Alert.alert('Cards Generated', 'Curriculum flashcards added to your deck!');
  };

  const handleCreateNote = async () => {
    if (!newNoteTitle.trim() || !newNoteContent.trim()) {
      Alert.alert('Missing Fields', 'Please enter note title and content.');
      return;
    }
    await addNote({
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
      subjectName: newNoteSubject,
    });
    setNewNoteTitle('');
    setNewNoteContent('');
    setShowAddNoteModal(false);
  };

  const handleCreateGoal = async () => {
    if (!newGoalTitle.trim()) {
      Alert.alert('Title Required', 'Please enter a study goal title.');
      return;
    }
    const mins = parseInt(newGoalMinutes, 10) || 30;
    await addStudyGoal({
      title: newGoalTitle.trim(),
      targetMinutes: mins,
      subjectName: newGoalSubject,
    });
    setNewGoalTitle('');
    setShowAddGoalModal(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Student Learning Workspace</Text>
          {stats?.entranceExamCountdown && (
            <View style={styles.countdownBadge}>
              <Text style={styles.countdownText}>
                📅 {stats.entranceExamCountdown.daysRemaining} Days to National EUEE
              </Text>
            </View>
          )}
        </View>

        <View style={{ width: 44 }} />
      </View>

      {/* Segmented Workspace Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'flashcards' && styles.tabButtonActive]}
          onPress={() => setActiveTab('flashcards')}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text
              style={[
                styles.tabButtonText,
                activeTab === 'flashcards' && styles.tabButtonTextActive,
              ]}
            >
              🗂️ Flashcards
            </Text>
            {dueCards.length > 0 && (
              <View style={styles.tabBadge}>
                <Text style={styles.tabBadgeText}>{dueCards.length}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'notes' && styles.tabButtonActive]}
          onPress={() => setActiveTab('notes')}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'notes' && styles.tabButtonTextActive]}
          >
            📝 Notes ({notes.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'planner' && styles.tabButtonActive]}
          onPress={() => setActiveTab('planner')}
        >
          <Text
            style={[styles.tabButtonText, activeTab === 'planner' && styles.tabButtonTextActive]}
          >
            🎯 Daily Planner
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ========================================== */}
        {/* TAB 1: FLASHCARDS (SM-2) */}
        {/* ========================================== */}
        {activeTab === 'flashcards' && (
          <View>
            {/* Summary Metrics */}
            <View style={styles.summaryBanner}>
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: '#EF4444' }]}>{dueCards.length}</Text>
                <Text style={styles.summaryLabel}>Due Today</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{filteredCards.length}</Text>
                <Text style={styles.summaryLabel}>Total Decks</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={[styles.summaryValue, { color: '#10B981' }]}>
                  {filteredCards.filter((c) => c.interval >= 21).length}
                </Text>
                <Text style={styles.summaryLabel}>Mastered (21d+)</Text>
              </View>
            </View>

            {/* Subject Filter Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScrollView}>
              {SUBJECT_LIST.map((sub) => (
                <TouchableOpacity
                  key={sub}
                  style={[styles.filterPill, selectedSubjectFilter === sub && styles.filterPillActive]}
                  onPress={() => setSelectedSubjectFilter(sub)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      selectedSubjectFilter === sub && styles.filterPillTextActive,
                    ]}
                  >
                    {sub}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actionButtonsRow}>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => setShowAddCardModal(true)}
              >
                <Ionicons name="add-circle-outline" size={16} color="#ffffff" />
                <Text style={styles.primaryActionBtnText}>New Card</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() => setShowAiGenModal(true)}
              >
                <Ionicons name="sparkles-outline" size={16} color={theme.colors.primary} />
                <Text style={styles.secondaryActionBtnText}>AI Generator</Text>
              </TouchableOpacity>
            </View>

            {/* Interactive Flashcard Card */}
            {activeCard ? (
              <View>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={styles.flashcardContainer}
                  onPress={() => setIsFlipped((prev) => !prev)}
                >
                  <View style={styles.flashcardHeader}>
                    <Text style={styles.flashcardCategory}>
                      {activeCard.subjectName || 'General'} • {activeCard.category || 'Topic'}
                    </Text>
                    <Text style={styles.flashcardInterval}>
                      Rep: {activeCard.repetition} • Interval: {activeCard.interval}d
                    </Text>
                  </View>

                  <View style={styles.flashcardBody}>
                    <Text style={styles.flashcardText}>
                      {isFlipped ? activeCard.backText : activeCard.frontText}
                    </Text>
                    <Text style={styles.flashcardHint}>
                      {isFlipped ? '💡 Explanation revealed' : '👆 Tap card to reveal answer'}
                    </Text>
                  </View>

                  {/* SM-2 Response Buttons (revealed when flipped) */}
                  {isFlipped && (
                    <View style={styles.sm2ButtonRow}>
                      <TouchableOpacity
                        style={[styles.sm2Btn, styles.sm2BtnAgain]}
                        onPress={() => handleSm2Review(1)}
                      >
                        <Text style={[styles.sm2BtnText, { color: '#DC2626' }]}>Again</Text>
                        <Text style={styles.sm2BtnInterval}>+1d</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.sm2Btn, styles.sm2BtnHard]}
                        onPress={() => handleSm2Review(2)}
                      >
                        <Text style={[styles.sm2BtnText, { color: '#D97706' }]}>Hard</Text>
                        <Text style={styles.sm2BtnInterval}>+2-3d</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.sm2Btn, styles.sm2BtnGood]}
                        onPress={() => handleSm2Review(3)}
                      >
                        <Text style={[styles.sm2BtnText, { color: '#059669' }]}>Good</Text>
                        <Text style={styles.sm2BtnInterval}>+6d</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.sm2Btn, styles.sm2BtnEasy]}
                        onPress={() => handleSm2Review(4)}
                      >
                        <Text style={[styles.sm2BtnText, { color: '#2563EB' }]}>Easy</Text>
                        <Text style={styles.sm2BtnInterval}>+10d+</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </TouchableOpacity>

                {/* Queue Progress Bar */}
                {dueCards.length > 0 && (
                  <Text style={{ textAlign: 'center', fontSize: 11, color: theme.colors.textMuted }}>
                    Reviewing card {currentReviewIndex + 1} of {dueCards.length} due today
                  </Text>
                )}
              </View>
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 36,
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radius.lg,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Text style={{ fontSize: 32 }}>🎉</Text>
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '700',
                    color: theme.colors.textPrimary,
                    marginTop: 8,
                  }}
                >
                  All caught up for today!
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: theme.colors.textSecondary,
                    textAlign: 'center',
                    marginTop: 4,
                    paddingHorizontal: 20,
                  }}
                >
                  Your memory consolidation is on track. Add new flashcards or review tomorrow!
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ========================================== */}
        {/* TAB 2: PERSONAL STUDY NOTES */}
        {/* ========================================== */}
        {activeTab === 'notes' && (
          <View>
            {/* Search Input */}
            <View style={styles.searchBarContainer}>
              <Ionicons name="search" size={16} color={theme.colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search study notes & formulas..."
                placeholderTextColor={theme.colors.textMuted}
                value={noteSearch}
                onChangeText={setNoteSearch}
              />
            </View>

            {/* Subject Filter Pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScrollView}>
              {SUBJECT_LIST.map((sub) => (
                <TouchableOpacity
                  key={sub}
                  style={[styles.filterPill, selectedSubjectFilter === sub && styles.filterPillActive]}
                  onPress={() => setSelectedSubjectFilter(sub)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      selectedSubjectFilter === sub && styles.filterPillTextActive,
                    ]}
                  >
                    {sub}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* New Note Button */}
            <TouchableOpacity
              style={[styles.primaryActionBtn, { marginBottom: 12 }]}
              onPress={() => setShowAddNoteModal(true)}
            >
              <Ionicons name="create-outline" size={16} color="#ffffff" />
              <Text style={styles.primaryActionBtnText}>Create Study Note</Text>
            </TouchableOpacity>

            {/* Notes List */}
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <View key={note.id} style={styles.noteCard}>
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteTitle}>{note.title}</Text>
                    {note.subjectName && (
                      <View style={styles.noteSubjectTag}>
                        <Text style={styles.noteSubjectText}>{note.subjectName}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.noteContent} numberOfLines={4}>
                    {note.content}
                  </Text>
                  <View style={styles.noteFooter}>
                    <Text style={styles.noteDate}>
                      {new Date(note.updatedAt).toLocaleDateString()}
                    </Text>
                    <TouchableOpacity onPress={() => deleteNote(note.id)}>
                      <Ionicons name="trash-outline" size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 36,
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radius.lg,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Text style={{ fontSize: 32 }}>📝</Text>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: theme.colors.textPrimary,
                    marginTop: 8,
                  }}
                >
                  No notes saved yet
                </Text>
                <Text style={{ fontSize: 11, color: theme.colors.textSecondary, marginTop: 4 }}>
                  Save key formulas and concepts as you read textbooks or chat with the AI Tutor.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* ========================================== */}
        {/* TAB 3: DAILY STUDY PLANNER */}
        {/* ========================================== */}
        {activeTab === 'planner' && (
          <View>
            {/* Countdown Banner */}
            <View style={styles.countdownCard}>
              <Text style={styles.countdownCardTitle}>
                🏆 Ethiopian University Entrance Examination
              </Text>
              <Text style={styles.countdownCardDesc}>
                {stats?.entranceExamCountdown?.daysRemaining || 220} days remaining until national exam
                sittings. Consistent daily focus drives top marks.
              </Text>
            </View>

            {/* Daily Target Progress */}
            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressTitle}>Today's Study Progress</Text>
                <Text style={styles.progressPercent}>
                  {stats?.dailyStudyPlan?.progressPercent || 0}%
                </Text>
              </View>
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${stats?.dailyStudyPlan?.progressPercent || 0}%` },
                  ]}
                />
              </View>
              <Text style={styles.progressDetails}>
                {stats?.dailyStudyPlan?.completedMinutes || 0} min completed of{' '}
                {stats?.dailyStudyPlan?.targetMinutes || 60} min daily target
              </Text>
            </View>

            {/* Add Goal Button */}
            <TouchableOpacity
              style={[styles.primaryActionBtn, { marginBottom: 12 }]}
              onPress={() => setShowAddGoalModal(true)}
            >
              <Ionicons name="add-circle-outline" size={16} color="#ffffff" />
              <Text style={styles.primaryActionBtnText}>Add Daily Study Goal</Text>
            </TouchableOpacity>

            {/* Goals List */}
            {studyGoals.length > 0 ? (
              studyGoals.map((goal) => (
                <View key={goal.id} style={styles.goalCard}>
                  <TouchableOpacity
                    style={[styles.goalCheck, goal.isCompleted && styles.goalCheckActive]}
                    onPress={() => toggleStudyGoal(goal.id)}
                  >
                    {goal.isCompleted && <Ionicons name="checkmark" size={14} color="#ffffff" />}
                  </TouchableOpacity>

                  <View style={styles.goalBody}>
                    <Text style={[styles.goalTitle, goal.isCompleted && styles.goalTitleDone]}>
                      {goal.title}
                    </Text>
                    <Text style={styles.goalMeta}>
                      {goal.subjectName || 'Study'} • {goal.completedMinutes}/{goal.targetMinutes} min
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.logMinutesBtn}
                    onPress={() => updateStudyGoalProgress(goal.id, 15)}
                  >
                    <Text style={styles.logMinutesBtnText}>+15 min</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{ marginLeft: 8 }}
                    onPress={() => deleteStudyGoal(goal.id)}
                  >
                    <Ionicons name="trash-outline" size={16} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              ))
            ) : (
              <View
                style={{
                  alignItems: 'center',
                  paddingVertical: 36,
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.radius.lg,
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                }}
              >
                <Text style={{ fontSize: 32 }}>🎯</Text>
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '700',
                    color: theme.colors.textPrimary,
                    marginTop: 8,
                  }}
                >
                  No study goals set for today
                </Text>
                <Text style={{ fontSize: 11, color: theme.colors.textSecondary, marginTop: 4 }}>
                  Plan 2-3 focused subject sessions to maintain continuous study momentum.
                </Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* ========================================== */}
      {/* MODAL: ADD FLASHCARD */}
      {/* ========================================== */}
      <Modal visible={showAddCardModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create New Flashcard</Text>

            <Text style={styles.inputLabel}>Subject:</Text>
            <TextInput
              style={styles.input}
              value={newCardSubject}
              onChangeText={setNewCardSubject}
              placeholder="e.g. Physics"
            />

            <Text style={styles.inputLabel}>Front (Question / Prompt):</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              multiline
              value={newCardFront}
              onChangeText={setNewCardFront}
              placeholder="e.g. State Ohm's Law and its mathematical formula."
            />

            <Text style={styles.inputLabel}>Back (Answer / Explanation):</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              multiline
              value={newCardBack}
              onChangeText={setNewCardBack}
              placeholder="e.g. V = I * R (Current is directly proportional to voltage at constant temp)."
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddCardModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleCreateCard}>
                <Text style={styles.modalSubmitBtnText}>Save Card</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL: AI FLASHCARD GENERATOR */}
      {/* ========================================== */}
      <Modal visible={showAiGenModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>AI Flashcard Generator ✨</Text>
            <Text style={{ fontSize: 12, color: theme.colors.textSecondary, marginBottom: 8 }}>
              Enter any curriculum topic to automatically generate high-yield Ethiopian examination cards.
            </Text>

            <Text style={styles.inputLabel}>Subject:</Text>
            <TextInput
              style={styles.input}
              value={aiSubject}
              onChangeText={setAiSubject}
              placeholder="e.g. Biology"
            />

            <Text style={styles.inputLabel}>Topic Title:</Text>
            <TextInput
              style={styles.input}
              value={aiTopicTitle}
              onChangeText={setAiTopicTitle}
              placeholder="e.g. Photosynthesis Light Reactions"
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAiGenModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleGenerateAiCards}>
                <Text style={styles.modalSubmitBtnText}>Generate Decks</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL: ADD STUDY NOTE */}
      {/* ========================================== */}
      <Modal visible={showAddNoteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Create Study Note</Text>

            <Text style={styles.inputLabel}>Subject:</Text>
            <TextInput
              style={styles.input}
              value={newNoteSubject}
              onChangeText={setNewNoteSubject}
              placeholder="e.g. Chemistry"
            />

            <Text style={styles.inputLabel}>Note Title:</Text>
            <TextInput
              style={styles.input}
              value={newNoteTitle}
              onChangeText={setNewNoteTitle}
              placeholder="e.g. Acid-Base Titration Summary"
            />

            <Text style={styles.inputLabel}>Content / Key Concepts:</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline, { minHeight: 120 }]}
              multiline
              value={newNoteContent}
              onChangeText={setNewNoteContent}
              placeholder="Record your summaries, formulas, or derivations here..."
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddNoteModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleCreateNote}>
                <Text style={styles.modalSubmitBtnText}>Save Note</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL: ADD STUDY GOAL */}
      {/* ========================================== */}
      <Modal visible={showAddGoalModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Daily Study Goal</Text>

            <Text style={styles.inputLabel}>Subject:</Text>
            <TextInput
              style={styles.input}
              value={newGoalSubject}
              onChangeText={setNewGoalSubject}
              placeholder="e.g. Mathematics"
            />

            <Text style={styles.inputLabel}>Goal Description:</Text>
            <TextInput
              style={styles.input}
              value={newGoalTitle}
              onChangeText={setNewGoalTitle}
              placeholder="e.g. Solve 15 Calculus Integration Problems"
            />

            <Text style={styles.inputLabel}>Target Minutes:</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={newGoalMinutes}
              onChangeText={setNewGoalMinutes}
              placeholder="30"
            />

            <View style={styles.modalButtonsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setShowAddGoalModal(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmitBtn} onPress={handleCreateGoal}>
                <Text style={styles.modalSubmitBtnText}>Add Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
