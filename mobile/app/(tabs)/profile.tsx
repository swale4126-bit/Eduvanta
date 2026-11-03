// Profile Tab Screen — Preferences, Grade & Stream Selection

import React from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { createProfileScreenStyles } from './profile.styles';

const GRADES = [9, 10, 11, 12];
const STREAMS: { value: StreamType; label: string; icon: string }[] = [
  { value: 'NATURAL_SCIENCE', label: 'Natural Science', icon: '🔬' },
  { value: 'SOCIAL_SCIENCE', label: 'Social Science', icon: '🌍' },
];

const SETTINGS_ITEMS = [
  { id: 'notifications', icon: '🔔', label: 'Notifications', value: 'Daily reminders on', color: '#FEF3C7' },
  { id: 'theme', icon: '🎨', label: 'Appearance', value: 'System default', color: '#EDE9FE' },
  { id: 'language', icon: '🌐', label: 'Language', value: 'English', color: '#DBEAFE' },
  { id: 'downloads', icon: '📥', label: 'Downloads & Storage', value: 'Manage offline files', color: '#D1FAE5' },
  { id: 'privacy', icon: '🔒', label: 'Privacy & Data', value: 'Manage your data', color: '#FEE2E2' },
];

export default function ProfileScreen() {
  const { theme, isDarkMode, toggleTheme } = useThemeStore();
  const { selectedGrade, selectedStream, setSelectedGrade, setSelectedStream } = useAppStore();
  const styles = React.useMemo(() => createProfileScreenStyles(theme), [theme]);

  const streamLabel =
    selectedStream === 'NATURAL_SCIENCE'
      ? 'Natural Science'
      : selectedStream === 'SOCIAL_SCIENCE'
      ? 'Social Science'
      : 'Not selected';

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.screenTitle}>Profile</Text>
        </View>

        {/* Account Card */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarEmoji}>🎓</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.avatarName}>Guest Learner</Text>
            <Text style={styles.avatarEmail}>Sign in to save your progress</Text>
          </View>
          <View style={styles.avatarBadge}>
            <Text style={styles.avatarBadgeText}>FREE</Text>
          </View>
        </View>

        {/* Grade Selection */}
        <Text style={styles.sectionLabel}>Your Grade</Text>
        <View style={styles.settingsGroup}>
          <View style={styles.gradeGrid}>
            {GRADES.map((grade) => {
              const isSelected = selectedGrade === grade;
              return (
                <Pressable
                  key={grade}
                  style={[
                    styles.gradeChip,
                    {
                      backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                      borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                    },
                  ]}
                  onPress={() => setSelectedGrade(grade)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`Grade ${grade}`}
                >
                  <Text
                    style={[
                      styles.gradeChipText,
                      { color: isSelected ? theme.colors.textInverse : theme.colors.textPrimary },
                    ]}
                  >
                    Grade {grade}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Stream Selection — only for Grades 11 & 12 */}
        {selectedGrade && selectedGrade >= 11 && (
          <>
            <Text style={styles.sectionLabel}>Your Stream</Text>
            <View style={styles.settingsGroup}>
              <View style={styles.streamGrid}>
                {STREAMS.map((stream) => {
                  const isSelected = selectedStream === stream.value;
                  return (
                    <Pressable
                      key={stream.value}
                      style={[
                        styles.streamCard,
                        {
                          backgroundColor: isSelected ? theme.colors.primaryMuted : theme.colors.surface,
                          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                        },
                      ]}
                      onPress={() => setSelectedStream(stream.value)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={stream.label}
                    >
                      <Text style={styles.streamIcon}>{stream.icon}</Text>
                      <Text
                        style={[
                          styles.streamTitle,
                          { color: isSelected ? theme.colors.primaryDark : theme.colors.textPrimary },
                        ]}
                      >
                        {stream.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </>
        )}

        {/* App Settings */}
        <Text style={styles.sectionLabel}>Settings</Text>
        <View style={styles.settingsGroup}>
          {/* Theme toggle — live, functional */}
          <Pressable
            style={styles.settingsItem}
            onPress={toggleTheme}
            accessibilityRole="switch"
            accessibilityLabel="Toggle dark mode"
          >
            <View style={[styles.settingsIconContainer, { backgroundColor: '#EDE9FE' }]}>
              <Text style={styles.settingsIcon}>{isDarkMode ? '🌙' : '☀️'}</Text>
            </View>
            <View style={styles.settingsTextBlock}>
              <Text style={styles.settingsTitle}>Appearance</Text>
              <Text style={styles.settingsValue}>{isDarkMode ? 'Dark mode' : 'Light mode'}</Text>
            </View>
            <Text style={styles.settingsChevron}>›</Text>
          </Pressable>

          {SETTINGS_ITEMS.filter((s) => s.id !== 'theme').map((item, idx, arr) => (
            <React.Fragment key={item.id}>
              <View style={styles.settingsDivider} />
              <Pressable
                style={styles.settingsItem}
                accessibilityRole="button"
                accessibilityLabel={item.label}
              >
                <View style={[styles.settingsIconContainer, { backgroundColor: item.color }]}>
                  <Text style={styles.settingsIcon}>{item.icon}</Text>
                </View>
                <View style={styles.settingsTextBlock}>
                  <Text style={styles.settingsTitle}>{item.label}</Text>
                  <Text style={styles.settingsValue}>{item.value}</Text>
                </View>
                <Text style={styles.settingsChevron}>›</Text>
              </Pressable>
            </React.Fragment>
          ))}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
