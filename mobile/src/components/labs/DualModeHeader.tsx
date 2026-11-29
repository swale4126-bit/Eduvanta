import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/lightTheme';

export type LabLearningMode = 'GUIDED_STUDENT' | 'TEACHER_DEMO';

interface DualModeHeaderProps {
  mode: LabLearningMode;
  onModeChange: (newMode: LabLearningMode) => void;
  theme: Theme;
}

export const DualModeHeader: React.FC<DualModeHeaderProps> = ({ mode, onModeChange, theme }) => {
  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, mode === 'GUIDED_STUDENT' && styles.tabBtnActive]}
          onPress={() => onModeChange('GUIDED_STUDENT')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Switch to Guided Student Mode"
        >
          <Ionicons
            name="school-outline"
            size={16}
            color={mode === 'GUIDED_STUDENT' ? '#2563EB' : '#64748B'}
          />
          <Text style={[styles.tabText, mode === 'GUIDED_STUDENT' && styles.tabTextActive]}>
            Guided Student
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, mode === 'TEACHER_DEMO' && styles.tabBtnActive]}
          onPress={() => onModeChange('TEACHER_DEMO')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Switch to Teacher Demonstration Mode"
        >
          <Ionicons
            name="easel-outline"
            size={16}
            color={mode === 'TEACHER_DEMO' ? '#2563EB' : '#64748B'}
          />
          <Text style={[styles.tabText, mode === 'TEACHER_DEMO' && styles.tabTextActive]}>
            Teacher Demo
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.modeBadge}>
        <Text style={styles.modeBadgeText}>
          {mode === 'GUIDED_STUDENT' ? '🎓 Step-by-Step Learning' : '📽️ Classroom Projector View'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#2563EB',
    fontWeight: '700',
  },
  modeBadge: {
    marginTop: 6,
    alignItems: 'center',
  },
  modeBadgeText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '500',
  },
});
