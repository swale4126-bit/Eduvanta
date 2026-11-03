// Register Screen — Account Creation

import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../../src/components/common/ScreenContainer';
import { CustomInput } from '../../src/components/forms/CustomInput';
import { AppButton } from '../../src/components/common/AppButton';
import { useThemeStore } from '../../src/store/useThemeStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useAppStore } from '../../src/store/useAppStore';
import { authApi } from '../../src/services/api/authApi';
import { createRegisterStyles } from './register.styles';

const GRADES = [9, 10, 11, 12];
const STREAMS = [
  { value: 'NATURAL_SCIENCE', label: 'Natural Science', icon: '🔬' },
  { value: 'SOCIAL_SCIENCE', label: 'Social Science', icon: '🌍' },
];

export default function RegisterScreen() {
  const { theme } = useThemeStore();
  const styles = React.useMemo(() => createRegisterStyles(theme), [theme]);
  const { loginSuccess } = useAuthStore();
  const { selectedGrade: appGrade, selectedStream: appStream } = useAppStore();

  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState<number>(appGrade ?? 9);
  const [stream, setStream] = useState<string>(appStream ?? 'NATURAL_SCIENCE');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleRegister = async () => {
    setErrorMessage(null);

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }

    const trimmedId = identifier.trim();
    if (!trimmedId) {
      setErrorMessage('Please enter an email address or phone number.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    // Determine whether identifier is email or phone
    const isEmail = trimmedId.includes('@');
    const email = isEmail ? trimmedId : undefined;
    const phoneNumber = !isEmail ? trimmedId : undefined;

    setLoading(true);
    try {
      const user = await authApi.register({
        fullName: fullName.trim(),
        email,
        phoneNumber,
        password,
        gradeLevel: grade,
        stream: grade >= 11 ? stream : 'GENERAL',
      });

      loginSuccess(user);
      router.replace('/(tabs)');
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.brandBadge}>
              <Text style={styles.brandEmoji}>🎓</Text>
            </View>
            <Text style={styles.title}>Join Eduvanta</Text>
            <Text style={styles.subtitle}>
              Create an account to personalize your learning and save your study progress.
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            {errorMessage ? (
              <View style={styles.generalError}>
                <Text style={styles.generalErrorText}>{errorMessage}</Text>
              </View>
            ) : null}

            <CustomInput
              label="Full Name"
              placeholder="e.g. Abebe Bekele"
              value={fullName}
              onChangeText={setFullName}
            />

            <CustomInput
              label="Email or Phone Number"
              placeholder="e.g. abebe@example.com or 0911..."
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />

            <CustomInput
              label="Password"
              placeholder="Create a password (min 6 characters)"
              value={password}
              onChangeText={setPassword}
              isPassword
            />

            {/* Grade Selection */}
            <Text style={styles.fieldLabel}>Grade Level</Text>
            <View style={styles.gradeRow}>
              {GRADES.map((g) => {
                const isSelected = grade === g;
                return (
                  <Pressable
                    key={g}
                    style={[
                      styles.gradeChip,
                      {
                        backgroundColor: isSelected ? theme.colors.primary : theme.colors.surface,
                        borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                      },
                    ]}
                    onPress={() => setGrade(g)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Grade ${g}`}
                  >
                    <Text
                      style={[
                        styles.gradeChipText,
                        { color: isSelected ? theme.colors.textInverse : theme.colors.textPrimary },
                      ]}
                    >
                      Grade {g}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Stream Selection for 11 & 12 */}
            {grade >= 11 && (
              <>
                <Text style={styles.fieldLabel}>Academic Stream</Text>
                <View style={styles.streamRow}>
                  {STREAMS.map((s) => {
                    const isSelected = stream === s.value;
                    return (
                      <Pressable
                        key={s.value}
                        style={[
                          styles.streamCard,
                          {
                            backgroundColor: isSelected ? theme.colors.primaryMuted : theme.colors.surface,
                            borderColor: isSelected ? theme.colors.primary : theme.colors.border,
                          },
                        ]}
                        onPress={() => setStream(s.value)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: isSelected }}
                        accessibilityLabel={s.label}
                      >
                        <Text style={styles.streamIcon}>{s.icon}</Text>
                        <Text
                          style={[
                            styles.streamTitle,
                            { color: isSelected ? theme.colors.primaryDark : theme.colors.textPrimary },
                          ]}
                        >
                          {s.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </>
            )}

            <AppButton
              title="Create Account"
              onPress={handleRegister}
              variant="primary"
              size="lg"
              loading={loading}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>Already have an account?</Text>
              <Pressable
                onPress={() => router.push('/(auth)/login')}
                accessibilityRole="button"
                accessibilityLabel="Go to sign in"
              >
                <Text style={styles.switchLink}>Sign In</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
