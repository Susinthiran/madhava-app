export type HabitFrequency = 'daily' | 'weekdays' | 'weekends';

export type HabitCategory =
  | 'spiritual'
  | 'mindfulness'
  | 'health'
  | 'study'
  | 'service';

export interface Habit {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly category: HabitCategory;
  readonly durationMonths: number;
  readonly frequency: HabitFrequency;
  readonly reminderTime?: string;
  readonly createdAt: string;
  readonly isArchived: boolean;
}

export interface HabitCompletion {
  readonly id: string;
  readonly habitId: string;
  readonly completedDate: string; // YYYY-MM-DD
  readonly completedAt: string;
}

export interface MeditationSession {
  readonly id: string;
  readonly durationSeconds: number;
  readonly completedAt: string;
  readonly audioTitle?: string;
  readonly note?: string;
}

export interface HabitMonthlyGoal {
  readonly id: string;
  readonly title: string;
  readonly category: HabitCategory;
  readonly durationMonths: number;
  readonly completedThisMonth: number;
  readonly goalThisMonth: number;
  readonly completionRate: number; // 0..100
}

export interface MonthlyProgressSummary {
  readonly monthKey: string; // YYYY-MM
  readonly totalHabitsPlanned: number;
  readonly totalHabitsCompleted: number;
  readonly completionRate: number; // 0..100
  readonly totalMeditationMinutes: number;
  readonly streakDays: number;
  readonly habitBreakdown?: readonly HabitMonthlyGoal[];
}

export interface DivineQuote {
  readonly id: string;
  readonly text: string;
  readonly source: string;
  readonly reflection: string;
}

export interface AsyncState<T> {
  readonly status: 'idle' | 'loading' | 'success' | 'error';
  readonly data?: T;
  readonly errorMessage?: string;
}

export interface AppPreferences {
  readonly themeMode: 'dark' | 'light' | 'system';
  readonly hasCompletedWelcome: boolean;
  readonly hapticsEnabled: boolean;
  readonly notificationsEnabled: boolean;
}
