import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { VoicePlayer } from '../common/VoicePlayer';
import { Theme } from '../../theme/lightTheme';

export interface ProcedureStep {
  stepNumber: number;
  title: string;
  instruction: string;
  actionRequired: string;
  hint?: string;
  safetyNote?: string;
}

interface GuidedStudentStepCardProps {
  currentStepIndex: number;
  steps: ProcedureStep[];
  mistakeMessage?: string | null;
  onClearMistake?: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onCompleteLab: () => void;
  theme: Theme;
}

export const GuidedStudentStepCard: React.FC<GuidedStudentStepCardProps> = ({
  currentStepIndex,
  steps,
  mistakeMessage,
  onClearMistake,
  onNextStep,
  onPrevStep,
  onCompleteLab,
  theme,
}) => {
  const currentStep = steps[currentStepIndex] || steps[0];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === steps.length - 1;

  const spokenText = `${currentStep.title}. ${currentStep.instruction}. ${
    currentStep.safetyNote ? `Safety notice: ${currentStep.safetyNote}` : ''
  }`;

  return (
    <View style={styles.card}>
      {/* Header with Step indicator and Voice Player */}
      <View style={styles.headerRow}>
        <View style={styles.stepBadge}>
          <Text style={styles.stepBadgeText}>
            Step {currentStepIndex + 1} of {steps.length}
          </Text>
        </View>

        <VoicePlayer
          compact
          id={`lab-step-${currentStepIndex}`}
          text={spokenText}
        />
      </View>

      {/* Step Title & Instruction in Simple English */}
      <Text style={styles.stepTitle}>{currentStep.title}</Text>
      <Text style={styles.stepInstruction}>{currentStep.instruction}</Text>

      {/* Action Prompt */}
      <View style={styles.actionBox}>
        <Ionicons name="hand-left-outline" size={16} color="#2563EB" />
        <Text style={styles.actionText}>{currentStep.actionRequired}</Text>
      </View>

      {/* Safety or Helpful Hint */}
      {currentStep.safetyNote && (
        <View style={styles.safetyBox}>
          <Ionicons name="shield-checkmark-outline" size={15} color="#D97706" />
          <Text style={styles.safetyText}>Safety Tip: {currentStep.safetyNote}</Text>
        </View>
      )}

      {/* Friendly Mistake Detection Alert */}
      {mistakeMessage && (
        <View style={styles.mistakeBox}>
          <View style={styles.mistakeHeader}>
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.mistakeTitle}>Let's check this step:</Text>
          </View>
          <Text style={styles.mistakeMessage}>{mistakeMessage}</Text>
          {onClearMistake && (
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={onClearMistake}
              activeOpacity={0.8}
            >
              <Text style={styles.retryBtnText}>Try Again</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Navigation Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.navBtn, styles.prevBtn, isFirst && styles.navBtnDisabled]}
          onPress={onPrevStep}
          disabled={isFirst}
          accessibilityRole="button"
          accessibilityLabel="Previous Step"
        >
          <Ionicons
            name="chevron-back"
            size={18}
            color={isFirst ? '#94A3B8' : '#475569'}
          />
          <Text style={[styles.navBtnText, isFirst && styles.navBtnTextDisabled]}>
            Previous
          </Text>
        </TouchableOpacity>

        {isLast ? (
          <TouchableOpacity
            style={[styles.navBtn, styles.completeBtn]}
            onPress={onCompleteLab}
            accessibilityRole="button"
            accessibilityLabel="Complete Practical Lab"
          >
            <Ionicons name="checkmark-done" size={18} color="#FFFFFF" />
            <Text style={styles.completeBtnText}>Finish & Save</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.navBtn, styles.nextBtn]}
            onPress={onNextStep}
            accessibilityRole="button"
            accessibilityLabel="Next Step"
          >
            <Text style={styles.nextBtnText}>Next Step</Text>
            <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  stepBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  stepInstruction: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  actionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    flex: 1,
  },
  safetyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFBEB',
    padding: 10,
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
  },
  safetyText: {
    fontSize: 12,
    color: '#92400E',
    flex: 1,
  },
  mistakeBox: {
    backgroundColor: '#FEF2F2',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    gap: 6,
  },
  mistakeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mistakeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B91C1C',
  },
  mistakeMessage: {
    fontSize: 13,
    color: '#991B1B',
    lineHeight: 18,
  },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 4,
  },
  retryBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 6,
  },
  navBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  prevBtn: {
    backgroundColor: '#F1F5F9',
  },
  nextBtn: {
    backgroundColor: '#2563EB',
  },
  completeBtn: {
    backgroundColor: '#16A34A',
  },
  navBtnDisabled: {
    opacity: 0.5,
  },
  navBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#475569',
  },
  navBtnTextDisabled: {
    color: '#94A3B8',
  },
  nextBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  completeBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
