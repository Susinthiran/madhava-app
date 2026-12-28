import { apiRequest } from '@/services/api/apiClient';
import type {
  Habit,
  HabitCategory,
  HabitFrequency,
  MeditationSession,
  MonthlyProgressSummary,
} from '@/types/domain';

export interface CloudHabit extends Habit {
  readonly completedToday?: boolean;
  readonly completionCount?: number;
  readonly completedDates?: string[];
}

export interface CreateHabitPayload {
  title: string;
  description?: string;
  category: HabitCategory;
  durationMonths: number;
  frequency?: HabitFrequency;
  reminderTime?: string;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const madhavaApi = {
  async listHabits(date?: string): Promise<CloudHabit[]> {
    const queryDate = date ?? getLocalDateKey();
    const res = await apiRequest<{ habits: CloudHabit[] }>(
      `/habits?date=${encodeURIComponent(queryDate)}`,
    );
    return res.habits;
  },

  async createHabit(payload: CreateHabitPayload): Promise<CloudHabit> {
    const res = await apiRequest<{ habit: CloudHabit }>('/habits', {
      method: 'POST',
      body: payload,
    });
    return res.habit;
  },

  async getHabit(id: string): Promise<CloudHabit> {
    const res = await apiRequest<{ habit: CloudHabit }>(
      `/habits/${encodeURIComponent(id)}`,
    );
    return res.habit;
  },

  async deleteHabit(id: string): Promise<void> {
    await apiRequest<{ ok: boolean }>(`/habits/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async toggleHabitCompletion(
    id: string,
    date?: string,
  ): Promise<{ habitId: string; date: string; completed: boolean }> {
    return apiRequest(`/habits/${encodeURIComponent(id)}/toggle`, {
      method: 'POST',
      body: {
        date: date ?? getLocalDateKey(),
        tzOffsetMinutes: new Date().getTimezoneOffset(),
      },
    });
  },

  async listMeditationSessions(): Promise<MeditationSession[]> {
    const res = await apiRequest<{ sessions: MeditationSession[] }>(
      '/meditation/sessions',
    );
    return res.sessions;
  },

  async saveMeditationSession(payload: {
    durationSeconds: number;
    audioTitle?: string;
    note?: string;
  }): Promise<MeditationSession> {
    const res = await apiRequest<{ session: MeditationSession }>(
      '/meditation/sessions',
      {
        method: 'POST',
        body: payload,
      },
    );
    return res.session;
  },

  async deleteMeditationSession(id: string): Promise<void> {
    await apiRequest<{ ok: boolean }>(
      `/meditation/sessions/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
      },
    );
  },

  async resetMonthlyMeditation(
    monthKey: string,
  ): Promise<{ deletedCount: number; monthKey: string }> {
    return apiRequest(
      `/meditation/sessions?month=${encodeURIComponent(monthKey)}`,
      {
        method: 'DELETE',
      },
    );
  },

  async getMonthlyProgress(monthKey?: string): Promise<MonthlyProgressSummary> {
    const query = monthKey ? `?month=${encodeURIComponent(monthKey)}` : '';
    const res = await apiRequest<{ summary: MonthlyProgressSummary }>(
      `/progress/monthly${query}`,
    );
    return res.summary;
  },

  async updatePreferences(partial: {
    themeMode?: 'dark' | 'light' | 'system';
    hapticsEnabled?: boolean;
    notificationsEnabled?: boolean;
  }): Promise<void> {
    await apiRequest('/auth/preferences', {
      method: 'PATCH',
      body: partial,
    });
  },
};
