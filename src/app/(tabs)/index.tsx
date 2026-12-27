import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PeacockFeatherEmblem } from '@/components/DivineArtwork';
import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { getQuoteOfTheDay } from '@/features/divine/quotes';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { madhavaApi, type CloudHabit } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import { formatReadableDate, getGreeting } from '@/utils/validation';

export default function HomeDashboardScreen() {
  const { palette, toggleTheme } = useMadhavaTheme();
  const { status, user } = useAuth();
  const quote = getQuoteOfTheDay();
  const [habits, setHabits] = useState<CloudHabit[]>([]);
  const [meditationMinutes, setMeditationMinutes] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (status !== 'authenticated') {
        setHabits([]);
        setMeditationMinutes(0);
        return;
      }

      let active = true;
      void Promise.all([
        madhavaApi.listHabits(),
        madhavaApi.getMonthlyProgress(),
      ])
        .then(([habitList, summary]) => {
          if (!active) return;
          setHabits(habitList);
          setMeditationMinutes(summary.totalMeditationMinutes);
        })
        .catch(() => {
          // Individual tabs surface detailed error/retry states.
        });

      return () => {
        active = false;
      };
    }, [status]),
  );

  const completedToday = habits.filter((h) => h.completedToday).length;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.greetingCol}>
          <Text style={[Typography.label, { color: palette.gold }]}>
            {formatReadableDate().toUpperCase()}
          </Text>
          <Text style={[Typography.h1, { color: palette.text }]}>
            {user ? `${getGreeting()}, ${user.name.split(' ')[0]}` : getGreeting()}
          </Text>
        </View>

        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleTheme}
            accessibilityRole="button"
            accessibilityLabel="Switch light or dark theme"
            style={[
              styles.iconButton,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Ionicons
              name={palette.isDark ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color={palette.gold}
            />
          </Pressable>
          <Pressable
            onPress={() => router.push('/settings')}
            accessibilityRole="button"
            accessibilityLabel="Open settings"
            style={[
              styles.iconButton,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
          >
            <Ionicons name="settings-outline" size={20} color={palette.text} />
          </Pressable>
        </View>
      </View>

      <LinearGradient
        colors={
          palette.isDark
            ? [BrandColors.royalBlue, '#12264A']
            : [BrandColors.deepNavy, BrandColors.royalBlue]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroLeft}>
          <Text style={styles.heroEyebrow}>DAILY REFLECTION</Text>
          <Text style={styles.heroQuote} numberOfLines={4}>
            “{quote.text}”
          </Text>
          <Text style={styles.heroSource}>— {quote.source}</Text>
        </View>
        <View style={styles.heroArt}>
          <PeacockFeatherEmblem size={82} />
        </View>
      </LinearGradient>

      {status !== 'authenticated' ? (
        <DivineCard accent="gold" style={styles.authBanner}>
          <Text style={[Typography.h3, { color: palette.text }]}>
            Connect Cloud Storage
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Sign in so your habits, daily progress, and meditation sessions are saved securely in PostgreSQL instead of your phone.
          </Text>
          <PrimaryButton
            label="Sign In / Create Account"
            icon="cloud-outline"
            onPress={() => router.push('/auth/login')}
          />
        </DivineCard>
      ) : null}

      <SectionHeader
        title="Today’s Overview"
        actionLabel="Monthly"
        onActionPress={() => router.push('/(tabs)/progress')}
      />
      <View style={styles.statsRow}>
        <DivineCard style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: palette.goldSoft }]}>
            <Ionicons name="checkmark-done-outline" size={18} color={palette.gold} />
          </View>
          <Text style={[styles.statValue, { color: palette.text }]}>
            {completedToday} / {habits.length}
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Habits Completed
          </Text>
        </DivineCard>

        <DivineCard style={styles.statCard}>
          <View style={[styles.statIcon, { backgroundColor: palette.peacockSoft }]}>
            <Ionicons name="leaf-outline" size={18} color={palette.peacockGreen} />
          </View>
          <Text style={[styles.statValue, { color: palette.text }]}>
            {meditationMinutes} min
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Meditation (Month)
          </Text>
        </DivineCard>
      </View>

      <SectionHeader title="Quick Actions" />
      <View style={styles.quickRow}>
        <DivineCard
          accent="gold"
          onPress={() => router.push('/habits/create')}
          accessibilityLabel="Create a new habit"
          style={styles.quickCard}
        >
          <Ionicons name="add-circle-outline" size={24} color={palette.gold} />
          <Text style={[Typography.h3, { color: palette.text }]}>New Habit</Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Save to PostgreSQL cloud
          </Text>
        </DivineCard>

        <DivineCard
          accent="peacock"
          onPress={() => router.push('/(tabs)/meditation')}
          accessibilityLabel="Open meditation space"
          style={styles.quickCard}
        >
          <Ionicons name="timer-outline" size={24} color={palette.peacockGreen} />
          <Text style={[Typography.h3, { color: palette.text }]}>Meditate</Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Live timer & log
          </Text>
        </DivineCard>
      </View>

      {status === 'authenticated' && habits.length > 0 ? (
        <>
          <SectionHeader
            title="Active Habits"
            actionLabel="View all"
            onActionPress={() => router.push('/(tabs)/habits')}
          />
          <View style={styles.habitList}>
            {habits.slice(0, 3).map((habit) => {
              const cat = HABIT_CATEGORY_META[habit.category];
              return (
                <DivineCard
                  key={habit.id}
                  onPress={() => router.push(`/habits/${habit.id}`)}
                  style={styles.habitCard}
                >
                  <View
                    style={[
                      styles.habitIcon,
                      {
                        backgroundColor: habit.completedToday
                          ? palette.goldSoft
                          : palette.peacockSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        habit.completedToday
                          ? 'checkmark-circle'
                          : (cat.icon as keyof typeof Ionicons.glyphMap)
                      }
                      size={20}
                      color={
                        habit.completedToday
                          ? palette.gold
                          : palette.isDark
                            ? BrandColors.peacockLight
                            : BrandColors.peacockGreen
                      }
                    />
                  </View>
                  <View style={styles.habitText}>
                    <Text style={[Typography.h3, { color: palette.text }]}>
                      {habit.title}
                    </Text>
                    <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                      {habit.durationMonths} {habit.durationMonths === 1 ? 'month' : 'months'} •{' '}
                      {habit.completedToday ? 'Done today' : cat.label}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
                </DivineCard>
              );
            })}
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  greetingCol: {
    gap: 2,
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: Radii.xl,
    padding: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(213, 174, 89, 0.35)',
  },
  heroLeft: {
    flex: 1,
    gap: Spacing.xs,
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: BrandColors.goldLight,
  },
  heroQuote: {
    fontSize: 14,
    lineHeight: 20,
    color: BrandColors.cream,
    fontStyle: 'italic',
  },
  heroSource: {
    fontSize: 12,
    fontWeight: '600',
    color: BrandColors.gold,
    marginTop: 2,
  },
  heroArt: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  authBanner: {
    gap: Spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    gap: Spacing.xs,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickCard: {
    flex: 1,
    gap: 4,
  },
  habitList: {
    gap: Spacing.sm,
  },
  habitCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 14,
  },
  habitIcon: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  habitText: {
    flex: 1,
    gap: 2,
  },
});
