import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { StateView } from '@/components/StateView';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi, type CloudHabit } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import { isSafeRouteId } from '@/utils/validation';

interface CalendarDay {
  readonly dayNumber: number; // 1..totalDays
  readonly dateKey: string; // YYYY-MM-DD (local date)
  readonly dayOfMonth: string; // e.g., "28"
  readonly shortMonth: string; // e.g., "Dec"
  readonly isToday: boolean;
  readonly isPast: boolean;
  readonly isFuture: boolean;
}

const DAYS_PER_MONTH = 30;

function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function buildDurationCalendar(createdAtIso: string, durationMonths: number): CalendarDay[] {
  const totalDays = Math.max(DAYS_PER_MONTH, durationMonths * DAYS_PER_MONTH);
  const parsed = new Date(createdAtIso);
  const start = Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  const startLocal = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const todayKey = toLocalDateKey(new Date());

  const days: CalendarDay[] = [];
  for (let i = 0; i < totalDays; i++) {
    const current = new Date(startLocal);
    current.setDate(startLocal.getDate() + i);
    const dateKey = toLocalDateKey(current);
    days.push({
      dayNumber: i + 1,
      dateKey,
      dayOfMonth: String(current.getDate()),
      shortMonth: current.toLocaleDateString('en-IN', { month: 'short' }),
      isToday: dateKey === todayKey,
      isPast: dateKey < todayKey,
      isFuture: dateKey > todayKey,
    });
  }
  return days;
}

export default function HabitDetailsScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const params = useLocalSearchParams<{ id?: string }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const isValid = isSafeRouteId(rawId);

  const [habit, setHabit] = useState<CloudHabit | null>(null);
  const [completedDates, setCompletedDates] = useState<Set<string>>(() => new Set());
  const [selectedMonthPage, setSelectedMonthPage] = useState(0);
  const [togglingDate, setTogglingDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);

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
      setCompletedDates(new Set(data.completedDates ?? []));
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

  const calendarDays = useMemo(() => {
    if (!habit) return [];
    return buildDurationCalendar(habit.createdAt, habit.durationMonths);
  }, [habit]);

  const monthPages = useMemo(() => {
    const count = Math.max(1, Math.ceil(calendarDays.length / DAYS_PER_MONTH));
    return Array.from({ length: count }, (_, idx) => idx);
  }, [calendarDays.length]);

  const visibleDays = useMemo(() => {
    const start = selectedMonthPage * DAYS_PER_MONTH;
    return calendarDays.slice(start, start + DAYS_PER_MONTH);
  }, [calendarDays, selectedMonthPage]);

  const completedInPlanCount = useMemo(() => {
    return calendarDays.filter((d) => completedDates.has(d.dateKey)).length;
  }, [calendarDays, completedDates]);

  const completionPercent = useMemo(() => {
    if (calendarDays.length === 0) return 0;
    return Math.min(100, Math.round((completedInPlanCount / calendarDays.length) * 100));
  }, [calendarDays.length, completedInPlanCount]);

  const handleToggleDate = async (dateKey: string) => {
    if (!habit || togglingDate) return;
    if (dateKey !== todayKey) {
      setErrorMsg('Only today can be ticked. Yesterday and tomorrow dates are locked.');
      return;
    }
    setTogglingDate(dateKey);
    setErrorMsg(null);
    try {
      const res = await madhavaApi.toggleHabitCompletion(habit.id, dateKey);
      setCompletedDates((prev) => {
        const next = new Set(prev);
        if (res.completed) next.add(dateKey);
        else next.delete(dateKey);
        return next;
      });
      if (dateKey === todayKey) {
        setHabit((prev) => (prev ? { ...prev, completedToday: res.completed } : prev));
      }
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError ? error.message : 'Failed to update date check-in.',
      );
    } finally {
      setTogglingDate(null);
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

  const isTodayDone = completedDates.has(todayKey);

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
          message="Sign in to view and tick your habit calendar stored in PostgreSQL."
          actionLabel="Sign In"
          onActionPress={() => router.replace('/auth/login')}
        />
      ) : loading ? (
        <StateView
          mode="loading"
          title="Loading habit"
          message="Fetching your habit calendar from PostgreSQL..."
        />
      ) : !habit ? (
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

          {/* Overall Plan Progress */}
          <DivineCard style={styles.progressCard}>
            <View style={styles.progressTop}>
              <Text style={[Typography.h3, { color: palette.text }]}>
                {habit.durationMonths} {habit.durationMonths === 1 ? 'Month' : 'Months'} Plan
              </Text>
              <Text style={[Typography.caption, { color: palette.gold, fontWeight: '700' }]}>
                {completedInPlanCount} / {calendarDays.length} days ({completionPercent}%)
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
              <View
                style={[
                  styles.fill,
                  {
                    width: `${completionPercent}%`,
                    backgroundColor: BrandColors.gold,
                  },
                ]}
              />
            </View>
          </DivineCard>

          {errorMsg ? (
            <DivineCard style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={palette.statusError}
              />
              <Text style={[Typography.caption, { color: palette.statusError, flex: 1 }]}>
                {errorMsg}
              </Text>
            </DivineCard>
          ) : null}

          <SectionHeader title="Habit Calendar (Today Only)" />

          {/* Month Pagination Tabs for Multi-Month Habits */}
          {monthPages.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.monthTabs}
            >
              {monthPages.map((pageIndex) => {
                const active = pageIndex === selectedMonthPage;
                return (
                  <Pressable
                    key={pageIndex}
                    onPress={() => setSelectedMonthPage(pageIndex)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.monthChip,
                      {
                        backgroundColor: active ? BrandColors.gold : palette.surface,
                        borderColor: active ? BrandColors.gold : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthChipText,
                        { color: active ? BrandColors.deepNavy : palette.text },
                      ]}
                    >
                      Month {pageIndex + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          {/* 30-Day Interactive Calendar Grid (Only Today Is Clickable) */}
          <DivineCard style={styles.calendarCard}>
            <View style={styles.calendarGrid}>
              {visibleDays.map((day) => {
                const checked = completedDates.has(day.dateKey);
                const busy = togglingDate === day.dateKey;
                const locked = !day.isToday;
                return (
                  <Pressable
                    key={day.dateKey}
                    onPress={() => void handleToggleDate(day.dateKey)}
                    disabled={busy || locked}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked, disabled: busy || locked }}
                    accessibilityLabel={`Day ${day.dayNumber}, ${day.shortMonth} ${day.dayOfMonth}${locked ? ', locked' : ', today'}`}
                    style={({ pressed }) => [
                      styles.dayTile,
                      {
                        backgroundColor: checked
                          ? BrandColors.peacockGreen
                          : palette.surfaceAlt,
                        borderColor: day.isToday
                          ? BrandColors.gold
                          : checked
                            ? BrandColors.peacockLight
                            : palette.border,
                        borderWidth: day.isToday ? 2 : 1,
                        opacity: locked && !checked ? 0.52 : pressed && day.isToday ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayDateText,
                        {
                          color: checked ? BrandColors.cream : palette.textMuted,
                        },
                      ]}
                    >
                      {day.shortMonth} {day.dayOfMonth}
                    </Text>
                    {busy ? (
                      <ActivityIndicator
                        size="small"
                        color={checked ? BrandColors.cream : palette.gold}
                      />
                    ) : checked ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={BrandColors.goldLight}
                      />
                    ) : day.isFuture ? (
                      <Ionicons
                        name="lock-closed-outline"
                        size={14}
                        color={palette.textMuted}
                      />
                    ) : (
                      <Text
                        style={[
                          styles.dayNumText,
                          {
                            color: day.isToday ? palette.gold : palette.textMuted,
                          },
                        ]}
                      >
                        D{day.dayNumber}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.legendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { borderColor: BrandColors.gold, borderWidth: 2 }]} />
                <Text style={[Typography.caption, { color: palette.textMuted }]}>Today (Tap)</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: BrandColors.peacockGreen }]} />
                <Text style={[Typography.caption, { color: palette.textMuted }]}>Done</Text>
              </View>
              <View style={styles.legendItem}>
                <Ionicons name="lock-closed-outline" size={12} color={palette.textMuted} />
                <Text style={[Typography.caption, { color: palette.textMuted }]}>Locked</Text>
              </View>
            </View>
          </DivineCard>

          <PrimaryButton
            label={isTodayDone ? 'Completed Today (Undo)' : 'Tick Today'}
            icon={isTodayDone ? 'checkmark-done-outline' : 'checkmark-circle-outline'}
            variant={isTodayDone ? 'peacock' : 'gold'}
            onPress={() => void handleToggleDate(todayKey)}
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
  progressCard: {
    gap: Spacing.sm,
  },
  progressTop: {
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
  },
  monthTabs: {
    gap: Spacing.sm,
    paddingBottom: 2,
  },
  monthChip: {
    paddingHorizontal: 16,
    height: 36,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  calendarCard: {
    gap: Spacing.md,
    padding: Spacing.md,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
  },
  dayTile: {
    width: '18.2%',
    minWidth: 50,
    height: 58,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dayDateText: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  dayNumText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  legendRow: {
    flexDirection: 'row',
    gap: Spacing.base,
    justifyContent: 'center',
    paddingTop: Spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
