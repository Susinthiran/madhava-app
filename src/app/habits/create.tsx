import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { HABIT_CATEGORY_META } from '@/features/habits/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import type { HabitCategory, HabitFrequency } from '@/types/domain';
import {
  isValidDurationMonths,
  isValidHabitTitle,
  sanitizeText,
} from '@/utils/validation';

const DURATION_OPTIONS = [1, 3, 6, 12] as const;
const FREQUENCY_OPTIONS: readonly HabitFrequency[] = ['daily', 'weekdays', 'weekends'];

export default function CreateHabitScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMonths, setDurationMonths] = useState<number>(3);
  const [frequency, setFrequency] = useState<HabitFrequency>('daily');
  const [category, setCategory] = useState<HabitCategory>('spiritual');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async () => {
    const cleanedTitle = sanitizeText(title, 80);
    const cleanedDesc = sanitizeText(description, 300);

    if (!isValidHabitTitle(cleanedTitle)) {
      setErrorMsg('Please enter a habit title between 2 and 80 characters.');
      return;
    }
    if (!isValidDurationMonths(durationMonths)) {
      setErrorMsg('Please choose a valid duration between 1 and 24 months.');
      return;
    }

    setErrorMsg(null);
    setSaving(true);
    try {
      await madhavaApi.createHabit({
        title: cleanedTitle,
        description: cleanedDesc || undefined,
        category,
        durationMonths,
        frequency,
      });
      router.back();
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'Could not save habit to cloud database.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: palette.text }]}>Create Habit</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close create habit screen"
          style={[
            styles.closeBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Ionicons name="close" size={20} color={palette.text} />
        </Pressable>
      </View>

      {status !== 'authenticated' ? (
        <StateView
          mode="empty"
          icon="cloud-outline"
          title="Sign in required"
          message="Habits are saved directly to the PostgreSQL cloud database. Please sign in first."
          actionLabel="Sign In"
          onActionPress={() => router.replace('/auth/login')}
        />
      ) : (
        <>
          <DivineCard style={styles.formCard}>
            <View style={styles.field}>
              <Text style={[Typography.label, { color: palette.gold }]}>
                HABIT TITLE
              </Text>
              <TextInput
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  setErrorMsg(null);
                }}
                placeholder="e.g., Morning Japa & Gratitude"
                placeholderTextColor={palette.textMuted}
                maxLength={80}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[Typography.label, { color: palette.gold }]}>
                NOTE (OPTIONAL)
              </Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="Why this habit matters to you..."
                placeholderTextColor={palette.textMuted}
                maxLength={300}
                multiline
                style={[
                  styles.input,
                  styles.multiline,
                  {
                    color: palette.text,
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                  },
                ]}
              />
            </View>

            <View style={styles.field}>
              <Text style={[Typography.label, { color: palette.gold }]}>
                DURATION (MONTHS)
              </Text>
              <View style={styles.optionRow}>
                {DURATION_OPTIONS.map((months) => {
                  const active = durationMonths === months;
                  return (
                    <Pressable
                      key={months}
                      onPress={() => setDurationMonths(months)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? BrandColors.gold : palette.surfaceAlt,
                          borderColor: active ? BrandColors.gold : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          { color: active ? BrandColors.deepNavy : palette.text },
                        ]}
                      >
                        {months}m
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[Typography.label, { color: palette.gold }]}>
                FREQUENCY
              </Text>
              <View style={styles.optionRow}>
                {FREQUENCY_OPTIONS.map((item) => {
                  const active = frequency === item;
                  return (
                    <Pressable
                      key={item}
                      onPress={() => setFrequency(item)}
                      style={[
                        styles.pill,
                        {
                          backgroundColor: active ? palette.peacockSoft : palette.surfaceAlt,
                          borderColor: active ? palette.peacockGreen : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          Typography.caption,
                          {
                            color: active ? palette.text : palette.textSecondary,
                            fontWeight: active ? '700' : '500',
                          },
                        ]}
                      >
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[Typography.label, { color: palette.gold }]}>
                CATEGORY
              </Text>
              <View style={styles.categoryWrap}>
                {(Object.keys(HABIT_CATEGORY_META) as HabitCategory[]).map((key) => {
                  const active = key === category;
                  const meta = HABIT_CATEGORY_META[key];
                  return (
                    <Pressable
                      key={key}
                      onPress={() => setCategory(key)}
                      style={[
                        styles.catChip,
                        {
                          backgroundColor: active ? palette.peacockSoft : palette.surfaceAlt,
                          borderColor: active ? palette.peacockGreen : palette.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          Typography.caption,
                          {
                            color: active ? palette.text : palette.textSecondary,
                            fontWeight: active ? '700' : '500',
                          },
                        ]}
                      >
                        {meta.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </DivineCard>

          {errorMsg ? (
            <DivineCard style={styles.feedbackCard}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={palette.statusError}
              />
              <Text
                style={[Typography.caption, styles.feedbackText, { color: palette.statusError }]}
              >
                {errorMsg}
              </Text>
            </DivineCard>
          ) : null}

          <PrimaryButton
            label="Save Habit to Cloud"
            icon="cloud-upload-outline"
            loading={saving}
            onPress={() => void handleSave()}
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
    justifyContent: 'space-between',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    gap: Spacing.lg,
  },
  field: {
    gap: Spacing.sm,
  },
  input: {
    height: 48,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  multiline: {
    height: 84,
    paddingTop: Spacing.md,
    textAlignVertical: 'top',
  },
  optionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  pill: {
    flex: 1,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontSize: 14,
    fontWeight: '700',
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  feedbackCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  feedbackText: {
    flex: 1,
  },
});
