import type { DivineQuote } from '@/types/domain';

export const DAILY_GITA_QUOTES: readonly DivineQuote[] = [
  {
    id: 'bg-2-47',
    text: 'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
    source: 'Bhagavad Gita 2.47',
    reflection:
      'Focus on steady, sincere effort in today’s habits rather than worrying about instant outcomes.',
  },
  {
    id: 'bg-6-5',
    text: 'Elevate yourself through the power of your mind, and do not degrade yourself.',
    source: 'Bhagavad Gita 6.5',
    reflection:
      'Gentle discipline transforms a restless mind into your calmest companion.',
  },
  {
    id: 'bg-6-17',
    text: 'Yoga becomes a destroyer of sorrow for one who is regulated in habits, sleep, and stillness.',
    source: 'Bhagavad Gita 6.17',
    reflection:
      'Balance and small sacred rhythms bring lasting peace to daily life.',
  },
  {
    id: 'bg-9-22',
    text: 'To those who are constantly devoted and meditate with steady love, I carry what they lack and preserve what they have.',
    source: 'Bhagavad Gita 9.22',
    reflection:
      'Return to your quiet space each day with warmth and consistency.',
  },
] as const;

export function getQuoteOfTheDay(date = new Date()): DivineQuote {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return DAILY_GITA_QUOTES[dayOfYear % DAILY_GITA_QUOTES.length] ?? DAILY_GITA_QUOTES[0];
}
