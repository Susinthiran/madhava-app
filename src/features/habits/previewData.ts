import type { Habit, HabitCategory } from '@/types/domain';

export const HABIT_CATEGORY_META: Record<
  HabitCategory,
  { label: string; icon: string; description: string }
> = {
  spiritual: {
    label: 'Spiritual',
    icon: 'sparkles-outline',
    description: 'Japa, prayer, gratitude, sacred reading',
  },
  mindfulness: {
    label: 'Mindfulness',
    icon: 'leaf-outline',
    description: 'Silence, breathing, conscious pauses',
  },
  health: {
    label: 'Wellness',
    icon: 'water-outline',
    description: 'Morning walk, hydration, restful sleep',
  },
  study: {
    label: 'Wisdom',
    icon: 'book-outline',
    description: 'Bhagavad Gita study, reflection, learning',
  },
  service: {
    label: 'Seva',
    icon: 'heart-outline',
    description: 'Acts of kindness, family care, charity',
  },
};

/**
 * Static Stage 1 preview records so navigation and card layouts can be
 * inspected before SQLite persistence is enabled in Stage 2.
 */
export const STAGE1_PREVIEW_HABITS: readonly Habit[] = [
  {
    id: 'preview-japa',
    title: 'Morning Japa & Gratitude',
    description: 'Begin the morning with quiet mantra repetition and three intentions.',
    category: 'spiritual',
    durationMonths: 3,
    frequency: 'daily',
    reminderTime: '06:00',
    createdAt: '2026-12-01T00:00:00.000Z',
    isArchived: false,
  },
  {
    id: 'preview-gita',
    title: 'Read One Gita Verse',
    description: 'Reflect peacefully on a single shloka and its everyday meaning.',
    category: 'study',
    durationMonths: 6,
    frequency: 'daily',
    reminderTime: '20:30',
    createdAt: '2026-12-01T00:00:00.000Z',
    isArchived: false,
  },
  {
    id: 'preview-walk',
    title: 'Evening Silent Walk',
    description: 'Twenty unhurried minutes away from screens at dusk.',
    category: 'mindfulness',
    durationMonths: 1,
    frequency: 'weekdays',
    reminderTime: '18:00',
    createdAt: '2026-12-01T00:00:00.000Z',
    isArchived: false,
  },
] as const;
