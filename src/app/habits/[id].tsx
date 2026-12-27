import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { Radii, Spacing, Typography } from '@/constants/theme';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi, type CloudHabit } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import { isSafeRouteId } from '@/utils/validation';

export default function HabitDetailsScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const isValid = isSafeRouteId(rawId);

  const [habit, setHabit] = useState<CloudHabit | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchHabit = useCallback(async () => {
    if (!isValid || status !== 'authenticated') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await madhavaApi.getHabit(rawId);
      setHabit(data);
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError ? error.message : 'Unable to load habit details.',
      );
    } finally {
      setLoading(false);
    }
  }, [isValid, rawId, status]);

  useEffect(() => {
    void fetchHabit();
  }, [fetchHabit]);

  const handleToggleToday = async () => {
    if (!habit) return;
    try {
      const res = await madhavaApi.toggleHabitCompletion(habit.id);
      setHabit((prev) =>
        prev
          ? {
              ...prev,
              completedToday: res.completed,
              completionCount: Math.max(
                0,
                (prev.completionCount ?? 0) + (res.completed ? 1 : -1),
              ),
            }
          : prev,
      );
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError ? error.message : 'Failed to toggle completion.',
      );
    }
  };

  const handleDelete = () => {
    if (!habit) return;
    Alert.alert('Delete Habit', `Remove "${habit.title}" from cloud database?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void madhavaApi
            .deleteHabit(habit.id)
            .then(() => router.replace('/(tabs)/habits'))
            .catch((error) =>
              setErrorMsg(
                error instanceof ApiError ? error.message : 'Could not delete habit.',
              ),
            );
        },
      },
    ]);
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backButton,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={palette.text} />
        </Pressable>
        <Text style={[Typography.h1, { color: palette.text }]}>
          Habit Details
        </Text>
      </View>

      {!isValid ? (
        <StateView
          mode="error"
          title="Invalid habit identifier"
          message="The requested habit link did not pass safe route validation."
          actionLabel="Return to Habits"
          onActionPress={() => router.replace('/(tabs)/habits')}
        />
      ) : status !== 'authenticated' ? (
        <StateView
          mode="empty"
          icon="cloud-outline"
          title="Sign in required"
          message="Sign in to view and update habits stored in PostgreSQL."
          actionLabel="Sign In"
          onActionPress={() => router.replace('/auth/login')}
        />
      ) : loading ? (
        <StateView
          mode="loading"
          title="Loading habit"
          message="Fetching details from PostgreSQL..."
        />
      ) : errorMsg || !habit ? (
        <StateView
          mode="error"
          title="Habit unavailable"
          message={errorMsg ?? 'Habit not found.'}
          actionLabel="Back to Habits"
          onActionPress={() => router.replace('/(tabs)/habits')}
        />
      ) : (
        <>
          <DivineCard accent="gold" style={styles.heroCard}>
            <Text style={[Typography.label, { color: palette.gold }]}>
              {HABIT_CATEGORY_META[habit.category].label.toUpperCase()}
            </Text>
            <Text style={[Typography.h1, { color: palette.text }]}>
              {habit.title}
            </Text>
            {habit.description ? (
              <Text style={[Typography.body, { color: palette.textSecondary }]}>
                {habit.description}
              </Text>
            ) : null}
          </DivineCard>

          <View style={styles.row}>
            <DivineCard style={styles.statCard}>
              <Text style={[Typography.caption, { color: palette.textMuted }]}>
                Duration
              </Text>
              <Text style={[Typography.h2, { color: palette.text }]}>
                {habit.durationMonths} {habit.durationMonths === 1 ? 'Month' : 'Months'}
              </Text>
            </DivineCard>
            <DivineCard style={styles.statCard}>
              <Text style={[Typography.caption, { color: palette.textMuted }]}>
                Total Check-ins
              </Text>
              <Text style={[Typography.h2, { color: palette.text }]}>
                {habit.completionCount ?? 0}
              </Text>
            </DivineCard>
          </View>

          <PrimaryButton
            label={habit.completedToday ? 'Completed Today (Undo)' : 'Mark Completed Today'}
            icon={habit.completedToday ? 'checkmark-done-outline' : 'checkmark-circle-outline'}
            variant={habit.completedToday ? 'peacock' : 'gold'}
            onPress={() => void handleToggleToday()}
          />

          <PrimaryButton
            label="Delete Habit"
            icon="trash-outline"
            variant="outline"
            onPress={handleDelete}
          />
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    gap: 4,
  },
});
