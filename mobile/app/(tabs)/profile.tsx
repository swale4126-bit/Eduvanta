// Profile Tab Screen — Preferences, Grade & Stream Selection, and Authentication

import React, { useEffect } from 'react';
import { View, Text, ScrollView, Pressable, Alert } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { AppButton } from '../../src/components/common/AppButton';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAppStore, StreamType } from '../../src/store/useAppStore';
import { useAuthStore } from '../../src/store/useAuthStore';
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
  const { user, isAuthenticated, logout, checkAuth } = useAuthStore();
  const styles = React.useMemo(() => createProfileScreenStyles(theme), [theme]);

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your Eduvanta account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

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
            <Text style={styles.avatarEmoji}>{isAuthenticated ? '👤' : '🎓'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.avatarName}>
              {isAuthenticated ? user?.fullName : 'Guest Learner'}
            </Text>
            <Text style={styles.avatarEmail}>
              {isAuthenticated
                ? user?.email || user?.phoneNumber || 'Authenticated Learner'
                : 'Sign in to save your progress'}
            </Text>
          </View>
          <View
            style={[
              styles.avatarBadge,
              isAuthenticated && { backgroundColor: theme.colors.successBg },
            ]}
          >
            <Text
              style={[
                styles.avatarBadgeText,
                isAuthenticated && { color: theme.colors.success },
              ]}
            >
              {isAuthenticated ? user?.role || 'STUDENT' : 'FREE'}
            </Text>
          </View>
        </View>

        {/* Sign In CTA if in Guest Mode */}
        {!isAuthenticated && (
          <View style={{ marginTop: theme.spacing.md }}>
            <AppButton
              title="Sign In or Create Account"
              onPress={() => router.push('/(auth)/login')}
              variant="outline"
              size="md"
            />
          </View>
        )}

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
        <Text style={styles.sectionLabel}>Learning Progress & Settings</Text>
        <View style={styles.settingsGroup}>
          {/* Student Learning Workspace */}
          <Pressable
            style={styles.settingsItem}
            onPress={() => router.push('/workspace' as any)}
            accessibilityRole="button"
            accessibilityLabel="Open Student Learning Workspace"
          >
            <View style={[styles.settingsIconContainer, { backgroundColor: '#DCFCE7' }]}>
              <Text style={styles.settingsIcon}>🗂️</Text>
            </View>
            <View style={styles.settingsTextBlock}>
              <Text style={styles.settingsTitle}>Learning Workspace</Text>
              <Text style={styles.settingsValue}>SM-2 Flashcards, Notes & Daily Goals</Text>
            </View>
            <Text style={styles.settingsChevron}>›</Text>
          </Pressable>

          <View style={styles.settingsDivider} />

          {/* Teacher Demonstration Hub */}
          <Pressable
            style={styles.settingsItem}
            onPress={() => router.push('/teacher' as any)}
            accessibilityRole="button"
            accessibilityLabel="Open Teacher Demonstration Hub"
          >
            <View style={[styles.settingsIconContainer, { backgroundColor: '#FEF3C7' }]}>
              <Text style={styles.settingsIcon}>👨‍🏫</Text>
            </View>
            <View style={styles.settingsTextBlock}>
              <Text style={styles.settingsTitle}>Teacher Demonstration Hub</Text>
              <Text style={styles.settingsValue}>Lesson plans & projector workbenches</Text>
            </View>
            <Text style={styles.settingsChevron}>›</Text>
          </Pressable>

          <View style={styles.settingsDivider} />

          {/* Exam Readiness & Diagnostic Analytics */}
          <Pressable
            style={styles.settingsItem}
            onPress={() => router.push('/analytics' as any)}
            accessibilityRole="button"
            accessibilityLabel="Open diagnostic intelligence"
          >
            <View style={[styles.settingsIconContainer, { backgroundColor: '#DBEAFE' }]}>
              <Text style={styles.settingsIcon}>📊</Text>
            </View>
            <View style={styles.settingsTextBlock}>
              <Text style={styles.settingsTitle}>Diagnostic Analytics</Text>
              <Text style={styles.settingsValue}>Entrance readiness & prerequisite gaps</Text>
            </View>
            <Text style={styles.settingsChevron}>›</Text>
          </Pressable>

          <View style={styles.settingsDivider} />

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

          {SETTINGS_ITEMS.filter((s) => s.id !== 'theme').map((item) => (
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

        {/* Log Out Button if authenticated */}
        {isAuthenticated && (
          <View style={{ marginTop: theme.spacing.xl }}>
            <AppButton
              title="Log Out"
              onPress={handleLogout}
              variant="outline"
              size="md"
              textStyle={{ color: theme.colors.error }}
              style={{ borderColor: theme.colors.error }}
            />
          </View>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}
