# MADHAVA – Your Divine Daily Companion

A serene, production-oriented Android habit tracker and meditation application built with **React Native**, **Expo SDK 58**, **TypeScript (strict)**, **Expo Router**, and **React Native Reanimated**, designed around a Lord Krishna-inspired aesthetic and **OWASP MASVS** security foundations.

> **Current milestone:** Stage 1 (Foundation, Theme, Navigation & Security Blueprint). Full habit tracking, SQLite CRUD, meditation timer audio playback, notifications, authentication, and cloud sync are intentionally deferred to Stage 2+.

## Tech Stack

- **Framework**: React Native (`0.88.x`) + Expo (`~58.1.5`)
- **Language**: TypeScript (strict mode)
- **Navigation**: Expo Router (typed routes)
- **Animations**: React Native Reanimated
- **Vector Artwork**: `react-native-svg` + generated Android adaptive PNG icons
- **Stage 2-Ready Core Modules**: `expo-sqlite`, `expo-secure-store`, `expo-audio`, `expo-notifications`, `expo-linear-gradient`, `@expo/vector-icons`, `expo-haptics`

## Project Structure

```text
assets/images/          # Generated MADHAVA peacock-feather & bansuri PNG icons
docs/
  SECURITY_ARCHITECTURE.md
scripts/
  generate-brand-icons.mjs
src/
  app/
    _layout.tsx         # Root stack, theme provider, safe area, gesture root
    index.tsx           # Animated splash screen
    welcome.tsx         # Welcome screen with Lord Krishna flute illustration
    settings.tsx        # Theme switcher, preferences & security summary
    (tabs)/
      _layout.tsx       # Custom 5-tab divine bottom navigation bar
      index.tsx         # Home Dashboard
      habits.tsx        # Habit Tracker (Stage 1 scaffold)
      meditation.tsx    # Meditation (Stage 1 scaffold)
      progress.tsx      # Monthly Progress (Stage 1 scaffold)
      divine.tsx        # Divine Space
    habits/
      create.tsx        # Create Habit modal (validated preview)
      [id].tsx          # Habit Details (safe route ID validation)
    meditation/
      history.tsx       # Meditation History (Stage 1 scaffold)
  components/           # Reusable UI & SVG artwork
  constants/            # Dark & Light Krishna palette, spacing, typography
  database/             # SQLite schema & parameterized query blueprint
  features/             # Domain modules (habits, meditation, progress, divine)
  hooks/                # Theme context & app preferences
  services/
    logging/            # Safe redacted logger
    security/           # SecureStore wrapper (Android Keystore)
    storage/            # Non-sensitive preference boundary
  types/                # Strict shared TypeScript models
  utils/                # Sanitization, validation, formatting helpers
```

## Getting Started

```bash
npm install
npx expo start
```

- Scan the QR code with **Expo Go** on Android, or press `a` once Android Studio / emulator (`ANDROID_HOME` & `adb`) are configured.
- Run TypeScript check: `npx tsc --noEmit`
- Run Expo health check: `npx expo-doctor`

## Security Documentation

See [docs/SECURITY_ARCHITECTURE.md](docs/SECURITY_ARCHITECTURE.md) for the OWASP MASVS v2 baseline, least-privilege Android permission configuration, and verification checklist.
