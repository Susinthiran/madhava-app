import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { StateView } from '@/components/StateView';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { getStage1EmptyProgress } from '@/features/progress/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import type { MonthlyProgressSummary } from '@/types/domain';
import { getCurrentMonthLabel } from '@/utils/validation';

export default function MonthlyProgressScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [summary, setSummary] = useState<MonthlyProgressSummary>(() =>
    getStage1EmptyProgress(),
  );
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [resettingMeditation, setResettingMeditation] = useState(false);
  const [loadErrorMsg, setLoadErrorMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  const loadProgress = useCallback(
    async (isRefresh = false) => {
      if (status !== 'authenticated') return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setLoadErrorMsg(null);
      setActionErrorMsg(null);
      try {
        const data = await madhavaApi.getMonthlyProgress();
        setSummary(data);
      } catch (error) {
        setLoadErrorMsg(
          error instanceof ApiError
            ? error.message
            : 'Unable to load monthly statistics.',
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
      void loadProgress(false);
    }, [loadProgress]),
  );

  const handleResetMeditationTotal = () => {
    Alert.alert(
      'Reset Meditation Time',
      `Delete all saved meditation sessions for ${getCurrentMonthLabel()} and reset your total to 0 minutes?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setResettingMeditation(true);
            setActionErrorMsg(null);
            void madhavaApi
              .resetMonthlyMeditation(summary.monthKey)
              .then(() => {
                setSummary((prev) => ({
                  ...prev,
                  totalMeditationMinutes: 0,
                }));
              })
              .catch((error) => {
                setActionErrorMsg(
                  error instanceof ApiError
                    ? error.message
                    : 'Could not reset meditation total.',
                );
              })
              .finally(() => {
                setResettingMeditation(false);
              });
          },
        },
      ],
    );
  };

  const habitBreakdown = summary.habitBreakdown ?? [];

  return (
    <ScreenContainer
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadProgress(true)}
            tintColor={palette.gold}
          />
        ),
      }}
    >
      <View>
        <Text style={[Typography.label, { color: palette.gold }]}>
          {getCurrentMonthLabel().toUpperCase()}
        </Text>
        <Text style={[Typography.h1, { color: palette.text }]}>
          Monthly Progress
        </Text>
      </View>

      {status !== 'authenticated' ? (
        <StateView
          mode="empty"
          icon="cloud-outline"
          title="Sign in for cloud stats"
          message="Your monthly completion rates and meditation minutes are calculated live from PostgreSQL."
          actionLabel="Sign In"
          onActionPress={() => router.push('/auth/login')}
        />
      ) : loading ? (
        <StateView
          mode="loading"
          title="Calculating progress"
          message="Aggregating your monthly records from PostgreSQL..."
        />
      ) : loadErrorMsg ? (
        <StateView
          mode="error"
          title="Could not load progress"
          message={loadErrorMsg}
          actionLabel="Retry"
          onActionPress={() => void loadProgress(false)}
        />
      ) : (
        <>
          {actionErrorMsg ? (
            <DivineCard style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={palette.statusError}
              />
              <Text style={[Typography.caption, { color: palette.statusError, flex: 1 }]}>
                {actionErrorMsg}
              </Text>
            </DivineCard>
          ) : null}

          <View style={styles.grid}>
            <DivineCard style={styles.metricCard}>
              <Ionicons name="pie-chart-outline" size={20} color={palette.gold} />
              <Text style={[styles.metricValue, { color: palette.text }]}>
                {summary.completionRate}%
              </Text>
              <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                Overall Goal
              </Text>
            </DivineCard>

            <DivineCard style={styles.metricCard}>
              <Ionicons name="flame-outline" size={20} color={palette.peacockGreen} />
              <Text style={[styles.metricValue, { color: palette.text }]}>
                {summary.streakDays} d
              </Text>
              <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                Current Streak
              </Text>
            </DivineCard>
          </View>

          <DivineCard accent="gold" style={styles.barCard}>
            <View style={styles.barHeader}>
              <Text style={[Typography.h3, { color: palette.text }]}>
                All Habits Monthly Goal
              </Text>
              <Text style={[Typography.caption, { color: palette.gold, fontWeight: '700' }]}>
                {summary.totalHabitsCompleted} / {summary.totalHabitsPlanned}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${Math.max(0, Math.min(100, summary.completionRate))}%`,
                    backgroundColor: BrandColors.gold,
                  },
                ]}
              />
            </View>
          </DivineCard>

          <SectionHeader title="Each Habit’s Monthly Goal" />
          {habitBreakdown.length === 0 ? (
            <StateView
              mode="empty"
              icon="checkmark-circle-outline"
              title="No active habits"
              message="Create a habit to see its individual monthly goal progress here."
              actionLabel="Create Habit"
              onActionPress={() => router.push('/habits/create')}
            />
          ) : (
            <View style={styles.habitList}>
              {habitBreakdown.map((item) => {
                const meta = HABIT_CATEGORY_META[item.category];
                return (
                  <DivineCard
                    key={item.id}
                    onPress={() => router.push(`/habits/${item.id}`)}
                    accessibilityLabel={`Open calendar for ${item.title}`}
                    style={styles.habitGoalCard}
                  >
                    <View style={styles.habitGoalTop}>
                      <View style={[styles.habitIcon, { backgroundColor: palette.peacockSoft }]}>
                        <Ionicons
                          name={meta.icon as keyof typeof Ionicons.glyphMap}
                          size={18}
                          color={
                            palette.isDark
                              ? BrandColors.peacockLight
                              : BrandColors.peacockGreen
                          }
                        />
                      </View>
                      <View style={styles.habitGoalTitleWrap}>
                        <Text
                          numberOfLines={1}
                          style={[Typography.h3, { color: palette.text }]}
                        >
                          {item.title}
                        </Text>
                        <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                          {item.completedThisMonth} / {item.goalThisMonth} days •{' '}
                          {item.completionRate}%
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={palette.textMuted}
                      />
                    </View>

                    <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${item.completionRate}%`,
                            backgroundColor:
                              item.completionRate >= 100
                                ? BrandColors.gold
                                : BrandColors.peacockGreen,
                          },
                        ]}
                      />
                    </View>
                  </DivineCard>
                );
              })}
            </View>
          )}

          <SectionHeader
            title="Meditation Total Time"
            actionLabel="History"
            onActionPress={() => router.push('/meditation/history')}
          />
          <DivineCard style={styles.medCard}>
            <View style={[styles.habitIcon, { backgroundColor: palette.peacockSoft }]}>
              <Ionicons name="leaf-outline" size={20} color={palette.peacockGreen} />
            </View>
            <View style={styles.medText}>
              <Text style={[Typography.h3, { color: palette.text }]}>
                {summary.totalMeditationMinutes} minutes
              </Text>
              <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                Total this month ({getCurrentMonthLabel()})
              </Text>
            </View>
            <Pressable
              onPress={handleResetMeditationTotal}
              disabled={resettingMeditation || summary.totalMeditationMinutes === 0}
              accessibilityRole="button"
              accessibilityLabel="Reset monthly meditation time"
              style={[
                styles.resetBtn,
                {
                  backgroundColor: 'rgba(224, 122, 122, 0.14)',
                  borderColor: 'rgba(224, 122, 122, 0.35)',
                  opacity:
                    resettingMeditation || summary.totalMeditationMinutes === 0
                      ? 0.4
                      : 1,
                },
              ]}
            >
              {resettingMeditation ? (
                <ActivityIndicator size="small" color={palette.statusError} />
              ) : (
                <>
                  <Ionicons
                    name="refresh-outline"
                    size={15}
                    color={palette.statusError}
                  />
                  <Text style={[styles.resetBtnText, { color: palette.statusError }]}>
                    Reset
                  </Text>
                </>
              )}
            </Pressable>
          </DivineCard>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  metricCard: {
    flex: 1,
    gap: 6,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  barCard: {
    gap: Spacing.sm,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 10,
    borderRadius: Radii.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radii.pill,
  },
  habitList: {
    gap: Spacing.sm,
  },
  habitGoalCard: {
    gap: Spacing.sm,
  },
  habitGoalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  habitIcon: {
    width: 38,
    height: 38,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitGoalTitleWrap: {
    flex: 1,
    gap: 2,
  },
  medCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  medText: {
    flex: 1,
    gap: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  resetBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
  },
});
