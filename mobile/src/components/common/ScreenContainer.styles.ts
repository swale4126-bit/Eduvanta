// ScreenContainer Component Styles

import { StyleSheet } from 'react-native';
import { Theme } from '../../theme';

export const createScreenContainerStyles = (theme: Theme) =>
  StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    padded: {
      paddingHorizontal: theme.spacing.screenPadding,
    },
  });
