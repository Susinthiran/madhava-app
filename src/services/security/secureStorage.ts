import * as SecureStore from 'expo-secure-store';

import { safeLogger } from '@/services/logging/safeLogger';

/**
 * Strict allowlist of keys permitted in SecureStore.
 * Never store passwords, plaintext secrets, or large blobs here.
 * On Android, SecureStore encrypts values using Android Keystore.
 */
export const SECURE_KEYS = {
  sessionToken: 'madhava.auth.session_token',
  refreshToken: 'madhava.auth.refresh_token',
  userPreferencesBackupKey: 'madhava.security.local_key_id',
} as const;

export type SecureKey = (typeof SECURE_KEYS)[keyof typeof SECURE_KEYS];

const SECURE_STORE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

export async function isSecureStorageAvailable(): Promise<boolean> {
  try {
    return await SecureStore.isAvailableAsync();
  } catch (error) {
    safeLogger.error('SecureStore availability check failed', error);
    return false;
  }
}

export async function setSecureItem(key: SecureKey, value: string): Promise<boolean> {
  try {
    if (!value || value.length > 2048) {
      safeLogger.warn('Rejected invalid SecureStore write payload');
      return false;
    }
    await SecureStore.setItemAsync(key, value, SECURE_STORE_OPTIONS);
    return true;
  } catch (error) {
    safeLogger.error('SecureStore write failed', error);
    return false;
  }
}

export async function getSecureItem(key: SecureKey): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(key, SECURE_STORE_OPTIONS);
  } catch (error) {
    safeLogger.error('SecureStore read failed', error);
    return null;
  }
}

export async function deleteSecureItem(key: SecureKey): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(key, SECURE_STORE_OPTIONS);
  } catch (error) {
    safeLogger.error('SecureStore delete failed', error);
  }
}

export async function clearSessionCredentials(): Promise<void> {
  await Promise.all([
    deleteSecureItem(SECURE_KEYS.sessionToken),
    deleteSecureItem(SECURE_KEYS.refreshToken),
  ]);
}
