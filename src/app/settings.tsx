import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import {
  BrandColors,
  Radii,
  Spacing,
  Typography,
  type ThemeMode,
} from '@/constants/theme';
import { useAppPreferences } from '@/hooks/useAppPreferences';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { getApiBaseUrl } from '@/services/api/config';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';

const THEME_OPTIONS: readonly {
  mode: ThemeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { mode: 'dark', label: 'Night', icon: 'moon-outline' },
  { mode: 'light', label: 'Dawn', icon: 'sunny-outline' },
  { mode: 'system', label: 'System', icon: 'phone-portrait-outline' },
];

export default function SettingsScreen() {
  const { palette, themeMode, setThemeMode } = useMadhavaTheme();
  const { preferences, patchPreferences } = useAppPreferences();
  const { status, user, logout } = useAuth();

  const handleThemeChange = (mode: ThemeMode) => {
    setThemeMode(mode);
    if (status === 'authenticated') {
      void madhavaApi.updatePreferences({ themeMode: mode }).catch(() => {});
    }
  };

  const handleHapticsChange = (value: boolean) => {
    patchPreferences({ hapticsEnabled: value });
    if (status === 'authenticated') {
      void madhavaApi.updatePreferences({ hapticsEnabled: value }).catch(() => {});
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.replace('/auth/login');
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backButton,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Ionicons name="arrow-back" size={20} color={palette.text} />
        </Pressable>
        <Text style={[Typography.h1, { color: palette.text }]}>Settings</Text>
      </View>

      <SectionHeader title="Cloud Account" />
      <DivineCard accent={status === 'authenticated' ? 'gold' : 'none'} style={styles.sectionCard}>
        {status === 'authenticated' && user ? (
          <>
            <View style={styles.accountRow}>
              <View style={[styles.avatar, { backgroundColor: palette.goldSoft }]}>
                <Ionicons name="person-outline" size={20} color={palette.gold} />
              </View>
              <View style={styles.settingInfo}>
                <Text style={[Typography.h3, { color: palette.text }]}>{user.name}</Text>
                <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                  {user.email}
                </Text>
              </View>
            </View>
            <PrimaryButton
              label="Sign Out"
              icon="log-out-outline"
              variant="outline"
              onPress={() => void handleSignOut()}
            />
          </>
        ) : (
          <>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              Not signed in. Connect your account so data saves in PostgreSQL cloud storage.
            </Text>
            <PrimaryButton
              label="Sign In / Create Account"
              icon="cloud-outline"
              onPress={() => router.push('/auth/login')}
            />
          </>
        )}
      </DivineCard>

      <SectionHeader title="Appearance" />
      <DivineCard style={styles.sectionCard}>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((option) => {
            const active = themeMode === option.mode;
            return (
              <Pressable
                key={option.mode}
                onPress={() => handleThemeChange(option.mode)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                style={[
                  styles.themeChip,
                  {
                    backgroundColor: active ? palette.goldSoft : palette.surfaceAlt,
                    borderColor: active ? palette.gold : palette.border,
                  },
                ]}
              >
                <Ionicons
                  name={option.icon}
                  size={18}
                  color={active ? palette.gold : palette.textSecondary}
                />
                <Text
                  style={[
                    Typography.caption,
                    {
                      color: active ? palette.text : palette.textSecondary,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </DivineCard>

      <SectionHeader title="Experience" />
      <DivineCard style={styles.listCard}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={[Typography.h3, { color: palette.text }]}>Gentle Haptics</Text>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              Synced to your PostgreSQL user profile
            </Text>
          </View>
          <Switch
            value={preferences.hapticsEnabled}
            onValueChange={handleHapticsChange}
            trackColor={{ false: palette.border, true: BrandColors.peacockGreen }}
            thumbColor={BrandColors.cream}
          />
        </View>
      </DivineCard>

      <SectionHeader title="Backend & Security" />
      <DivineCard style={styles.listCard}>
        <View style={styles.infoRow}>
          <Ionicons name="server-outline" size={20} color={palette.peacockGreen} />
          <View style={styles.settingInfo}>
            <Text style={[Typography.h3, { color: palette.text }]}>
              Express.js + PostgreSQL Endpoint
            </Text>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              {getApiBaseUrl()}
            </Text>
          </View>
        </View>

        <View style={[styles.divider, { backgroundColor: palette.border }]} />

        <View style={styles.infoRow}>
          <Ionicons name="shield-checkmark-outline" size={20} color={palette.gold} />
          <View style={styles.settingInfo}>
            <Text style={[Typography.h3, { color: palette.text }]}>
              Android Keystore Session Storage
            </Text>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              JWT tokens stored only in Expo SecureStore (never AsyncStorage). Production builds enforce HTTPS.
            </Text>
          </View>
        </View>
      </DivineCard>

      <Text style={[Typography.caption, styles.version, { color: palette.textMuted }]}>
        MADHAVA v1.0.0 • Express.js + PostgreSQL Cloud Edition
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCard: {
    gap: Spacing.md,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  listCard: {
    gap: Spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  divider: {
    height: 1,
  },
  version: {
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
