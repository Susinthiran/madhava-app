import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { PeacockFeatherEmblem } from '@/components/DivineArtwork';
import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Radii, Spacing, Typography } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { useAuth } from '@/services/auth/authContext';
import { ApiError } from '@/services/api/apiClient';
import { sanitizeText } from '@/utils/validation';

export default function RegisterScreen() {
  const { palette } = useMadhavaTheme();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRegister = async () => {
    const cleanName = sanitizeText(name, 80);
    const cleanEmail = sanitizeText(email, 190).toLowerCase();

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      await register(cleanName, cleanEmail, password);
      router.replace('/(tabs)');
    } catch (error) {
      setErrorMsg(
        error instanceof ApiError
          ? error.message
          : 'Account creation failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <View style={styles.artWrap}>
          <PeacockFeatherEmblem size={84} />
          <Text style={[Typography.h1, { color: palette.text }]}>
            Create Account
          </Text>
          <Text style={[Typography.body, styles.subtitle, { color: palette.textSecondary }]}>
            All your habits and meditation sessions are securely stored in PostgreSQL cloud database.
          </Text>
        </View>

        <DivineCard style={styles.card}>
          <View style={styles.field}>
            <Text style={[Typography.label, { color: palette.gold }]}>NAME</Text>
            <TextInput
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrorMsg(null);
              }}
              placeholder="Your name"
              placeholderTextColor={palette.textMuted}
              autoComplete="name"
              textContentType="name"
              importantForAutofill="yes"
              maxLength={80}
              style={[
                styles.input,
                {
                  color: palette.text,
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.border,
                },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[Typography.label, { color: palette.gold }]}>EMAIL</Text>
            <TextInput
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErrorMsg(null);
              }}
              placeholder="you@example.com"
              placeholderTextColor={palette.textMuted}
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              importantForAutofill="yes"
              autoCorrect={false}
              spellCheck={false}
              returnKeyType="next"
              keyboardType="email-address"
              style={[
                styles.input,
                {
                  color: palette.text,
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.border,
                },
              ]}
            />
          </View>

          <View style={styles.field}>
            <Text style={[Typography.label, { color: palette.gold }]}>
              PASSWORD (MIN 8 CHARS)
            </Text>
            <View
              style={[
                styles.passwordWrap,
                {
                  backgroundColor: palette.surfaceAlt,
                  borderColor: palette.border,
                },
              ]}
            >
              <TextInput
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setErrorMsg(null);
                }}
                placeholder="Choose a strong password"
                placeholderTextColor={palette.textMuted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                textContentType="newPassword"
                importantForAutofill="yes"
                autoCorrect={false}
                spellCheck={false}
                returnKeyType="done"
                onSubmitEditing={() => void handleRegister()}
                style={[styles.passwordInput, { color: palette.text }]}
              />
              <Pressable
                onPress={() => setShowPassword((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                hitSlop={8}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={palette.textMuted}
                />
              </Pressable>
            </View>
          </View>

          {errorMsg ? (
            <View style={styles.errorRow}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={palette.statusError}
              />
              <Text style={[Typography.caption, { color: palette.statusError, flex: 1 }]}>
                {errorMsg}
              </Text>
            </View>
          ) : null}

          <PrimaryButton
            label="Create Cloud Account"
            icon="shield-checkmark-outline"
            loading={submitting}
            onPress={() => void handleRegister()}
          />
        </DivineCard>

        <View style={styles.footerRow}>
          <Text style={[Typography.body, { color: palette.textSecondary }]}>
            Already have an account?
          </Text>
          <Pressable onPress={() => router.replace('/auth/login')}>
            <Text style={[Typography.bodyMedium, { color: palette.gold, fontWeight: '700' }]}>
              Sign In
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  inner: {
    gap: Spacing.lg,
  },
  artWrap: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 320,
  },
  card: {
    gap: Spacing.md,
  },
  field: {
    gap: Spacing.xs,
  },
  input: {
    height: 48,
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  passwordWrap: {
    height: 48,
    borderRadius: Radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.md,
    paddingRight: Spacing.sm,
  },
  passwordInput: {
    flex: 1,
    height: '100%',
    fontSize: 15,
  },
  eyeBtn: {
    padding: 4,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
