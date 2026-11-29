import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TeacherDemoBarProps {
  currentStepIndex: number;
  totalSteps: number;
  onNextStep: () => void;
  onPrevStep: () => void;
  onResetDemo: () => void;
  isLocked: boolean;
  onToggleLock: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export const TeacherDemoBar: React.FC<TeacherDemoBarProps> = ({
  currentStepIndex,
  totalSteps,
  onNextStep,
  onPrevStep,
  onResetDemo,
  isLocked,
  onToggleLock,
  isPlaying,
  onTogglePlay,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.badge}>
          <Ionicons name="videocam-outline" size={16} color="#DC2626" />
          <Text style={styles.badgeText}>Teacher Demonstration Mode</Text>
        </View>

        <TouchableOpacity
          style={[styles.lockBtn, isLocked && styles.lockBtnActive]}
          onPress={onToggleLock}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel={isLocked ? 'Unlock Parameters' : 'Lock Parameters'}
        >
          <Ionicons
            name={isLocked ? 'lock-closed' : 'lock-open-outline'}
            size={16}
            color={isLocked ? '#FFFFFF' : '#475569'}
          />
          <Text style={[styles.lockBtnText, isLocked && styles.lockBtnTextActive]}>
            {isLocked ? 'Parameters Locked' : 'Lock Parameters'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Presentation Step Navigation Controls */}
      <View style={styles.controlRow}>
        <TouchableOpacity
          style={[styles.controlBtn, currentStepIndex === 0 && styles.controlBtnDisabled]}
          onPress={onPrevStep}
          disabled={currentStepIndex === 0}
          accessibilityRole="button"
          accessibilityLabel="Previous Demonstration Step"
        >
          <Ionicons name="play-back" size={18} color="#0F172A" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlBtn, styles.playBtn]}
          onPress={onTogglePlay}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause Demonstration' : 'Auto Play Demonstration'}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={20}
            color="#FFFFFF"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.controlBtn,
            currentStepIndex === totalSteps - 1 && styles.controlBtnDisabled,
          ]}
          onPress={onNextStep}
          disabled={currentStepIndex === totalSteps - 1}
          accessibilityRole="button"
          accessibilityLabel="Next Demonstration Step"
        >
          <Ionicons name="play-forward" size={18} color="#0F172A" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={onResetDemo}
          accessibilityRole="button"
          accessibilityLabel="Reset Demonstration"
        >
          <Ionicons name="refresh" size={18} color="#475569" />
        </TouchableOpacity>

        <View style={styles.stepCounter}>
          <Text style={styles.stepCounterText}>
            Step {currentStepIndex + 1} / {totalSteps}
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F8FAFC',
  },
  lockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1E293B',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  lockBtnActive: {
    backgroundColor: '#DC2626',
    borderColor: '#B91C1C',
  },
  lockBtnText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#CBD5E1',
  },
  lockBtnTextActive: {
    color: '#FFFFFF',
  },
  controlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  controlBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    backgroundColor: '#2563EB',
  },
  controlBtnDisabled: {
    opacity: 0.4,
  },
  stepCounter: {
    marginLeft: 'auto',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  stepCounterText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E2E8F0',
  },
});
