import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { BrandColors, Radii, Shadows, Spacing } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'gold' | 'peacock' | 'outline';
  icon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function PrimaryButton({
  label,
  onPress,
  variant = 'gold',
  icon,
  loading = false,
  disabled = false,
  style,
}: PrimaryButtonProps) {
  const { palette } = useMadhavaTheme();
  const isDisabled = disabled || loading;

  const backgroundColor =
    variant === 'gold'
      ? BrandColors.gold
      : variant === 'peacock'
        ? BrandColors.peacockGreen
        : 'transparent';

  const textColor =
    variant === 'gold'
      ? BrandColors.deepNavy
      : variant === 'peacock'
        ? BrandColors.cream
        : palette.text;

  const borderColor =
    variant === 'outline' ? palette.borderAccent : 'transparent';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.button,
        variant === 'gold' && Shadows.goldGlow,
        {
          backgroundColor,
          borderColor,
          borderWidth: variant === 'outline' ? 1.2 : 0,
          opacity: isDisabled ? 0.55 : pressed ? 0.88 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: Radii.pill,
    paddingHorizontal: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});
