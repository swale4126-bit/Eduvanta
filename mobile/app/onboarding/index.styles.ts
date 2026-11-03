// Onboarding Screen Styles

import { StyleSheet, Dimensions } from 'react-native';
import { Theme } from '../../src/theme/lightTheme';

const { width } = Dimensions.get('window');

export const createOnboardingStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'space-between',
    },
    topBar: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      paddingHorizontal: theme.spacing.screenPadding,
      paddingTop: theme.spacing.md,
      height: 48,
    },
    skipButton: {
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.sm,
    },
    skipText: {
      ...(theme.typography['label'] as object),
      color: theme.colors.textMuted,
      fontWeight: '600',
    },
    slideList: {
      flex: 1,
    },
    slideItem: {
      width: width,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: theme.spacing.xl,
    },
    iconOuterContainer: {
      width: 120,
      height: 120,
      borderRadius: theme.radius.full,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: theme.spacing.xxl,
      ...(theme.shadows['md'] as object),
    },
    iconText: {
      fontSize: 54,
    },
    badge: {
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.xxs,
      borderRadius: theme.radius.full,
      marginBottom: theme.spacing.sm,
    },
    badgeText: {
      ...(theme.typography['caption'] as object),
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.6,
    },
    title: {
      ...(theme.typography['displayMedium'] as object),
      color: theme.colors.textPrimary,
      textAlign: 'center',
      marginBottom: theme.spacing.sm,
    },
    description: {
      ...(theme.typography['bodyLarge'] as object),
      color: theme.colors.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      paddingHorizontal: theme.spacing.md,
    },
    footer: {
      paddingHorizontal: theme.spacing.screenPadding,
      paddingBottom: theme.spacing.xxxl,
      gap: theme.spacing.xl,
    },
    dotsRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      gap: theme.spacing.sm,
    },
    dot: {
      height: 8,
      borderRadius: theme.radius.full,
    },
    dotActive: {
      width: 24,
      backgroundColor: theme.colors.primary,
    },
    dotInactive: {
      width: 8,
      backgroundColor: theme.colors.border,
    },
  });
