# MADHAVA Security Architecture (Express.js + PostgreSQL Cloud Edition)

> **Status notice:** This document defines the security architecture and controls implemented for **MADHAVA – Your Divine Daily Companion** aligned with **OWASP MASVS v2** and **OWASP API Security Top 10**. **Design alone does not prove security.** Every control must be dynamically verified against the deployed HTTPS backend and Android APK build.

## 1. Data Storage & Trust Boundaries

| Asset | Storage Location | Protection |
| --- | --- | --- |
| User accounts, habits, completions, meditation sessions, preferences | **PostgreSQL 14+ Cloud Database** (`backend/sql/schema.sql`) | Accessed exclusively through Express.js API with `WHERE user_id = $1` ownership isolation & parameterized `$1, $2, ...` queries |
| Passwords | PostgreSQL `users.password_hash` | Node.js built-in `crypto.scrypt` with random 16-byte per-user salt and `timingSafeEqual` verification (never plaintext) |
| JWT Access Token (`15m`) & Refresh Token (`30d`) | Mobile: `expo-secure-store` (Android Keystore) | `WHEN_UNLOCKED_THIS_DEVICE_ONLY`; `AsyncStorage` is **not installed** |
| Refresh Token Revocation State | PostgreSQL `refresh_tokens.token_hash` | Stored as **SHA-256 hash** only; rotated on every `/auth/refresh` and revoked on `/auth/logout` |
| Secrets (`JWT_*_SECRET`, `DATABASE_URL`) | `backend/.env` only (gitignored) | Validated at startup by Zod; never hardcoded or placed in `EXPO_PUBLIC_*` |

## 2. Mobile Controls (OWASP MASVS)

- **HTTPS enforcement**: `src/services/api/config.ts` blocks plain HTTP in production builds (`!__DEV__`), allowing local LAN HTTP only during development.
- **Single-flight token refresh**: `src/services/api/apiClient.ts` transparently rotates expired tokens on `401` and clears Keystore credentials on failure.
- **Input sanitization & safe route IDs**: `src/utils/validation.ts` strips control characters, enforces length limits, and validates dynamic route IDs before calling the API.
- **Redacted logging**: `src/services/logging/safeLogger.ts` strips secrets, tokens, emails, and auth payloads.
- **Least-privilege Android permissions**: `CAMERA`, `RECORD_AUDIO`, `READ_CONTACTS`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, and `SYSTEM_ALERT_WINDOW` are explicitly blocked in `app.json`. `expo-audio` sets `microphonePermission: false` and `recordAudioAndroid: false`.

## 3. Backend Controls (Express.js + PostgreSQL)

- **SQL Injection prevention**: 100% bound `$1, $2, ...` parameterized queries via `pg`.
- **Broken Object Level Authorization (BOLA) prevention**: Every query under `/api/v1/habits`, `/api/v1/meditation`, and `/api/v1/progress` scopes strictly to authenticated `userId`.
- **Server-side validation**: Every route parses request inputs via `zod` schemas.
- **Brute-force & DoS protection**: `helmet`, strict CORS origin allowlist, `express-rate-limit` (stricter limit of 30 req / 15m on `/api/v1/auth`), and `64kb` JSON body limit.
- **Safe error handling**: Never returns raw SQL errors or stack traces to clients.

## 4. Verification Status

- [x] Zero hardcoded secrets, DB credentials, or JWT secrets in source code.
- [x] `AsyncStorage` not installed.
- [x] `backend/` TypeScript build verified cleanly (`npm --prefix backend run build`).
- [ ] Live PostgreSQL migration & integration test (pending real `DATABASE_URL` in `backend/.env`).
- [ ] Deployed HTTPS TLS verification & APK dynamic security audit (pending EAS build & hosting).
