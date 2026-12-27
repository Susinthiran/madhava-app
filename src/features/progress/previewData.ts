import type { MonthlyProgressSummary } from '@/types/domain';

export function getStage1EmptyProgress(date = new Date()): MonthlyProgressSummary {
  const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return {
    monthKey,
    totalHabitsPlanned: 0,
    totalHabitsCompleted: 0,
    completionRate: 0,
    totalMeditationMinutes: 0,
    streakDays: 0,
  };
}
