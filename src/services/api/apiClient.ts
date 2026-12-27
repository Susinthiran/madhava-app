import { safeLogger } from '@/services/logging/safeLogger';
import {
  clearSessionCredentials,
  getSecureItem,
  SECURE_KEYS,
  setSecureItem,
} from '@/services/security/secureStorage';
import { getApiBaseUrl, isApiTransportSafe } from '@/services/api/config';

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  timeoutMs?: number;
}

let inFlightRefresh: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (inFlightRefresh) return inFlightRefresh;

  inFlightRefresh = (async () => {
    try {
      const refreshToken = await getSecureItem(SECURE_KEYS.refreshToken);
      if (!refreshToken) return null;

      const baseUrl = getApiBaseUrl();
      if (!isApiTransportSafe(baseUrl)) {
        safeLogger.warn('Blocked insecure API transport during token refresh');
        return null;
      }

      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        await clearSessionCredentials();
        return null;
      }

      const data = (await response.json()) as {
        accessToken?: string;
        refreshToken?: string;
      };
      if (!data.accessToken || !data.refreshToken) {
        await clearSessionCredentials();
        return null;
      }

      await Promise.all([
        setSecureItem(SECURE_KEYS.sessionToken, data.accessToken),
        setSecureItem(SECURE_KEYS.refreshToken, data.refreshToken),
      ]);
      return data.accessToken;
    } catch (error) {
      safeLogger.error('Token refresh failed', error);
      return null;
    } finally {
      inFlightRefresh = null;
    }
  })();

  return inFlightRefresh;
}

async function executeRequest<T>(
  path: string,
  options: RequestOptions,
  allowRetry: boolean,
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!isApiTransportSafe(baseUrl)) {
    throw new ApiError(
      'Insecure API URL blocked. Production builds must use HTTPS.',
      0,
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 12000,
  );

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (options.auth !== false) {
      const token = await getSecureItem(SECURE_KEYS.sessionToken);
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    const response = await fetch(`${baseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 401 && options.auth !== false && allowRetry) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        return executeRequest<T>(path, options, false);
      }
    }

    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
    };

    if (!response.ok) {
      throw new ApiError(
        payload.error ?? 'Request failed. Please try again.',
        response.status,
      );
    }

    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiError('Server took too long to respond. Check your connection.', 0);
    }
    throw new ApiError(
      'Cannot reach MADHAVA cloud server. Verify your API URL and internet connection.',
      0,
    );
  } finally {
    clearTimeout(timeout);
  }
}

export function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  return executeRequest<T>(path, options, true);
}
