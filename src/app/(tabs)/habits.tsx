import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi, type CloudHabit } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';

export default function HabitsScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [habits, setHabits] = useState<CloudHabit[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadHabits = useCallback(
    async (isRefresh = false) => {
      if (status !== 'authenticated') return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);
      try {
        const list = await madhavaApi.listHabits();
        setHabits(list);
      } catch (error) {
        setErrorMsg(
          error instanceof ApiError
            ? error.message
            : 'Unable to load habits from cloud server.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [status],
  );

  useFocusEffect(
    useCallback(() => {
      void loadHabits(false);
    }, [loadHabits]),
  );

  const handleToggle = async (habitId: string) => {
    try {
      const res = await madhavaApi.toggleHabitCompletion(habitId);
      setHabits((prev) =>
        prev.map((h) =>
          h.id === habitId ? { ...h, completedToday: res.completed } : h,
        ),
      );
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError ? error.message : 'Failed to update habit status.',
      );
    }
  };

  return (
    <ScreenContainer
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadHabits(true)}
            tintColor={palette.gold}
          />
        ),
      }}
    >
      <View style={styles.header}>
        <View>
          <Text style={[Typography.label, { color: palette.gold }]}>
            PostgreSQL CLOUD SYNC
          </Text>
          <Text style={[Typography.h1, { color: palette.text }]}>
            Habit Tracker
          </Text>
        </View>
        {status === 'authenticated' ? (
          <Pressable
            onPress={() => router.push('/habits/create')}
            accessibilityRole="button"
            accessibilityLabel="Create new habit"
            style={[styles.addBtn, { backgroundColor: BrandColors.gold }]}
          >
            <Ionicons name="add" size={22} color={BrandColors.deepNavy} />
          </Pressable>
        ) : null}
      </View>

      {status !== 'authenticated' ? (
        <StateView
          mode="empty"
          icon="cloud-outline"
          title="Sign in to track cloud habits"
          message="Your habits are stored securely in the PostgreSQL cloud database—not on your phone."
          actionLabel="Sign In"
          onActionPress={() => router.push('/auth/login')}
        />
      ) : loading ? (
        <StateView
          mode="loading"
          title="Loading your habits"
          message="Fetching your daily practices from PostgreSQL cloud storage..."
        />
      ) : errorMsg ? (
        <StateView
          mode="error"
          title="Could not sync habits"
          message={errorMsg}
          actionLabel="Retry"
          onActionPress={() => void loadHabits(false)}
        />
      ) : habits.length === 0 ? (
        <StateView
          mode="empty"
          icon="sparkles-outline"
          title="No habits yet"
          message="Create your first daily spiritual or wellness habit with a duration in months."
          actionLabel="Create Habit"
          onActionPress={() => router.push('/habits/create')}
        />
      ) : (
        <View style={styles.list}>
          {habits.map((habit) => {
            const cat = HABIT_CATEGORY_META[habit.category];
            const done = Boolean(habit.completedToday);
            return (
              <DivineCard
                key={habit.id}
                accent={done ? 'gold' : 'none'}
                onPress={() => router.push(`/habits/${habit.id}`)}
                style={styles.card}
              >
                <View style={styles.cardTop}>
                  <Pressable
                    onPress={() => void handleToggle(habit.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: done }}
                    accessibilityLabel={`Mark ${habit.title} ${done ? 'incomplete' : 'complete'}`}
                    style={[
                      styles.checkBtn,
                      {
                        backgroundColor: done ? BrandColors.gold : palette.surfaceAlt,
                        borderColor: done ? BrandColors.gold : palette.borderAccent,
                      },
                    ]}
                  >
                    {done ? (
                      <Ionicons name="checkmark" size={18} color={BrandColors.deepNavy} />
                    ) : null}
                  </Pressable>
                  <View style={styles.titleWrap}>
                    <Text style={[Typography.h3, { color: palette.text }]}>
                      {habit.title}
                    </Text>
                    <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                      {cat.label} • {habit.durationMonths}{' '}
                      {habit.durationMonths === 1 ? 'month' : 'months'}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
                </View>
                {habit.description ? (
                  <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                    {habit.description}
                  </Text>
                ) : null}
              </DivineCard>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    gap: Spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  checkBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
});
