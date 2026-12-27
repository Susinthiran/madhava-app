/**
 * Safe input validation and sanitization helpers.
 * Note: Frontend validation improves UX only. Any future backend API
 * must re-validate and authorize all inputs independently.
 */

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F]/g;

export function sanitizeText(value: string, maxLength = 200): string {
  return value.replace(CONTROL_CHARS_REGEX, '').trim().slice(0, maxLength);
}

export function isValidHabitTitle(title: string): boolean {
  const cleaned = sanitizeText(title, 80);
  return cleaned.length >= 2 && cleaned.length <= 80;
}

export function isValidDurationMonths(months: number): boolean {
  return Number.isInteger(months) && months >= 1 && months <= 24;
}

export function isValidHttpsUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isSafeRouteId(id: string | undefined): id is string {
  if (!id) return false;
  return /^[a-zA-Z0-9_-]{1,64}$/.test(id);
}

export function getGreeting(hour = new Date().getHours()): string {
  if (hour < 5) return 'Peaceful Night';
  if (hour < 12) return 'Shubh Prabhat';
  if (hour < 17) return 'Namaste';
  if (hour < 21) return 'Shubh Sandhya';
  return 'Peaceful Night';
}

export function formatReadableDate(date = new Date()): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

export function getCurrentMonthLabel(date = new Date()): string {
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}
