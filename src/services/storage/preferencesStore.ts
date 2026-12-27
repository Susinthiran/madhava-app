import type { AppPreferences } from '@/types/domain';

/**
 * Non-sensitive UI preference boundary for Stage 1.
 *
 * Security rule: Never store auth tokens, passwords, secrets, or sensitive
 * user data in unencrypted storage. Sensitive credentials belong exclusively
 * in `services/security/secureStorage.ts` (Android Keystore via SecureStore).
 *
 * Persistent non-sensitive preferences will move to SQLite in Stage 2.
 */
let memoryPreferences: AppPreferences = {
  themeMode: 'dark',
  hasCompletedWelcome: false,
  hapticsEnabled: true,
  notificationsEnabled: false,
};

export function getPreferences(): AppPreferences {
  return memoryPreferences;
}

export function updatePreferences(partial: Partial<AppPreferences>): AppPreferences {
  memoryPreferences = {
    ...memoryPreferences,
    ...partial,
  };
  return memoryPreferences;
}
