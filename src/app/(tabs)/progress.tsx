import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { StateView } from '@/components/StateView';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadProgress = useCallback(
    async (isRefresh = false) => {
      if (status !== 'authenticated') return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);
      try {
        const data = await madhavaApi.getMonthlyProgress();
        setSummary(data);
      } catch (error) {
        setErrorMsg(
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
      ) : errorMsg ? (
        <StateView
          mode="error"
          title="Could not load progress"
          message={errorMsg}
          actionLabel="Retry"
          onActionPress={() => void loadProgress(false)}
        />
      ) : (
        <>
          <View style={styles.grid}>
            <DivineCard style={styles.metricCard}>
              <Ionicons name="pie-chart-outline" size={20} color={palette.gold} />
              <Text style={[styles.metricValue, { color: palette.text }]}>
                {summary.completionRate}%
              </Text>
              <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                Completion Rate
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
                Monthly Habit Goal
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

          <SectionHeader title="Meditation" />
          <DivineCard style={styles.medCard}>
            <Ionicons name="leaf-outline" size={22} color={palette.peacockGreen} />
            <View style={styles.medText}>
              <Text style={[Typography.h3, { color: palette.text }]}>
                {summary.totalMeditationMinutes} minutes meditated
              </Text>
              <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                Calculated directly from your PostgreSQL cloud meditation sessions.
              </Text>
            </View>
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
  medCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  medText: {
    flex: 1,
    gap: 2,
  },
});
