import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Radii, Spacing, Typography } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

interface StateViewProps {
  mode: 'loading' | 'empty' | 'error';
  title: string;
  message: string;
  icon?: keyof typeof Ionicons.glyphMap;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function StateView({
  mode,
  title,
  message,
  icon = 'sparkles-outline',
  actionLabel,
  onActionPress,
}: StateViewProps) {
  const { palette } = useMadhavaTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.surfaceAlt,
          borderColor: mode === 'error' ? palette.statusError : palette.border,
        },
      ]}
    >
      {mode === 'loading' ? (
        <ActivityIndicator size="large" color={palette.gold} />
      ) : (
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor:
                mode === 'error' ? 'rgba(224, 122, 122, 0.16)' : palette.goldSoft,
            },
          ]}
        >
          <Ionicons
            name={mode === 'error' ? 'alert-circle-outline' : icon}
            size={26}
            color={mode === 'error' ? palette.statusError : palette.gold}
          />
        </View>
      )}

      <Text style={[Typography.h3, styles.title, { color: palette.text }]}>
        {title}
      </Text>
      <Text style={[Typography.body, styles.message, { color: palette.textSecondary }]}>
        {message}
      </Text>

      {actionLabel && onActionPress ? (
        <PrimaryButton
          label={actionLabel}
          onPress={onActionPress}
          variant={mode === 'error' ? 'outline' : 'gold'}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    borderRadius: Radii.lg,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    maxWidth: 300,
  },
  button: {
    marginTop: Spacing.sm,
    height: 44,
  },
});
