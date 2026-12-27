import type { MeditationSession } from '@/types/domain';

export const MEDITATION_DURATION_PRESETS = [5, 10, 15, 20, 30] as const;

export const STAGE1_PREVIEW_SESSIONS: readonly MeditationSession[] = [
  {
    id: 'session-preview-1',
    durationSeconds: 900,
    completedAt: '2026-12-26T06:15:00.000Z',
    audioTitle: 'Local Bansuri Track (Stage 2)',
    note: 'Calm sunrise breath awareness.',
  },
  {
    id: 'session-preview-2',
    durationSeconds: 600,
    completedAt: '2026-12-25T21:10:00.000Z',
    audioTitle: 'Silent Session',
    note: 'Gentle evening stillness.',
  },
] as const;

export function formatMinutesLabel(totalSeconds: number): string {
  const mins = Math.max(0, Math.round(totalSeconds / 60));
  return `${mins} min`;
}
