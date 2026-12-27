import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { MEDITATION_DURATION_PRESETS } from '@/features/meditation/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MeditationScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const startRef = useRef<number | null>(null);
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(isRunning ? 1.14 : 1.06, {
          duration: isRunning ? 2200 : 3000,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(0.96, {
          duration: isRunning ? 2200 : 3000,
          easing: Easing.inOut(Easing.ease),
        }),
      ),
      -1,
      true,
    );
  }, [isRunning, pulse]);

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const selectPreset = (minutes: number) => {
    if (isRunning) return;
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setMessage(null);
  };

  const handleToggleRun = () => {
    if (!isRunning && remainingSeconds === 0) {
      setRemainingSeconds(selectedMinutes * 60);
    }
    if (!isRunning && !startRef.current) {
      startRef.current = Date.now();
    }
    setMessage(null);
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    setIsRunning(false);
    startRef.current = null;
    setRemainingSeconds(selectedMinutes * 60);
    setMessage(null);
  };

  const handleSaveSession = async () => {
    const elapsed = Math.max(0, selectedMinutes * 60 - remainingSeconds);
    if (elapsed < 10) {
      setMessage('Meditate for at least 10 seconds before saving.');
      return;
    }
    if (status !== 'authenticated') {
      setMessage('Please sign in so sessions save directly to PostgreSQL cloud storage.');
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      await madhavaApi.saveMeditationSession({
        durationSeconds: elapsed,
        audioTitle: 'Silent Session',
      });
      setIsRunning(false);
      startRef.current = null;
      setRemainingSeconds(selectedMinutes * 60);
      setMessage(`Saved ${Math.round(elapsed / 60) || 1} min session to PostgreSQL cloud.`);
    } catch (error) {
      setMessage(
        error instanceof ApiError
          ? error.message
          : 'Could not save meditation session.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={[Typography.label, { color: palette.gold }]}>
            INNER STILLNESS
          </Text>
          <Text style={[Typography.h1, { color: palette.text }]}>
            Meditation
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/meditation/history')}
          accessibilityRole="button"
          accessibilityLabel="View meditation history"
          style={[
            styles.historyBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Ionicons name="time-outline" size={20} color={palette.gold} />
        </Pressable>
      </View>

      <View style={styles.timerSection}>
        <Animated.View
          style={[
            styles.outerHalo,
            haloStyle,
            {
              backgroundColor: palette.isDark
                ? 'rgba(213, 174, 89, 0.12)'
                : 'rgba(40, 124, 114, 0.12)',
            },
          ]}
        />
        <View
          style={[
            styles.timerCircle,
            {
              backgroundColor: palette.surface,
              borderColor: isRunning ? BrandColors.gold : palette.borderAccent,
            },
          ]}
        >
          <Text style={[styles.timerLabel, { color: palette.gold }]}>
            {isRunning ? 'MEDITATING' : 'READY'}
          </Text>
          <Text style={[styles.timerText, { color: palette.text }]}>
            {formatClock(remainingSeconds)}
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Breathe gently
          </Text>
        </View>
      </View>

      <View style={styles.presets}>
        {MEDITATION_DURATION_PRESETS.map((minutes) => {
          const active = minutes === selectedMinutes;
          return (
            <Pressable
              key={minutes}
              onPress={() => selectPreset(minutes)}
              disabled={isRunning}
              accessibilityRole="button"
              accessibilityState={{ selected: active, disabled: isRunning }}
              style={[
                styles.presetPill,
                {
                  backgroundColor: active ? BrandColors.gold : palette.surface,
                  borderColor: active ? BrandColors.gold : palette.border,
                  opacity: isRunning && !active ? 0.45 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  { color: active ? BrandColors.deepNavy : palette.text },
                ]}
              >
                {minutes}m
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.controlsRow}>
        <PrimaryButton
          label={isRunning ? 'Pause' : 'Start'}
          icon={isRunning ? 'pause' : 'play'}
          onPress={handleToggleRun}
          style={styles.flexBtn}
        />
        <PrimaryButton
          label="Reset"
          icon="refresh-outline"
          variant="outline"
          onPress={handleReset}
        />
      </View>

      <PrimaryButton
        label="Save Session to PostgreSQL"
        icon="cloud-upload-outline"
        variant="peacock"
        loading={saving}
        onPress={() => void handleSaveSession()}
      />

      {message ? (
        <DivineCard accent="gold" style={styles.msgCard}>
          <Ionicons name="information-circle-outline" size={18} color={palette.gold} />
          <Text style={[Typography.caption, { color: palette.text, flex: 1 }]}>
            {message}
          </Text>
        </DivineCard>
      ) : null}

      <PrimaryButton
        label="View Meditation History"
        icon="list-outline"
        variant="outline"
        onPress={() => router.push('/meditation/history')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyBtn: {
    width: 42,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  outerHalo: {
    position: 'absolute',
    width: 248,
    height: 248,
    borderRadius: 124,
  },
  timerCircle: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  timerText: {
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  presets: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  presetPill: {
    flex: 1,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  msgCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
  },
});
