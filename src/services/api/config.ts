import { isValidHttpsUrl } from '@/utils/validation';

const DEFAULT_DEV_API_URL = 'http://localhost:4000/api/v1';

/**
 * Resolves the backend API base URL from Expo public environment config.
 * Note: EXPO_PUBLIC_API_URL is NOT a secret. Never put DB credentials or
 * signing keys in EXPO_PUBLIC_* variables.
 *
 * Security rule: Production builds require HTTPS.
 */
export function getApiBaseUrl(): string {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  const base = configured && configured.length > 0 ? configured : DEFAULT_DEV_API_URL;
  return base.replace(/\/+$/, '');
}

export function isApiTransportSafe(url = getApiBaseUrl()): boolean {
  if (isValidHttpsUrl(url)) return true;
  if (__DEV__) {
    return /^http:\/\/(localhost|127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+)(:\d+)?(\/|$)/.test(
      url,
    );
  }
  return false;
}
