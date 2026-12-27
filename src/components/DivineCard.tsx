import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Radii, Shadows, Spacing } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

interface DivineCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  accent?: 'none' | 'gold' | 'peacock';
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function DivineCard({
  children,
  style,
  accent = 'none',
  onPress,
  accessibilityLabel,
}: DivineCardProps) {
  const { palette } = useMadhavaTheme();

  const borderColor =
    accent === 'gold'
      ? palette.borderAccent
      : accent === 'peacock'
        ? palette.peacockGreen
        : palette.border;

  const shadow =
    accent === 'gold' && palette.isDark
      ? Shadows.goldGlow
      : palette.isDark
        ? Shadows.cardDark
        : Shadows.cardLight;

  const containerStyle = [
    styles.card,
    shadow,
    {
      backgroundColor: palette.surface,
      borderColor,
    },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [containerStyle, pressed && styles.pressed]}
      >
        {children}
      </Pressable>
    );
  }

  return <View style={containerStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.base,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
});
