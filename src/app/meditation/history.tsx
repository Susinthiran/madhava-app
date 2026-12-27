import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { DivineCard } from '@/components/DivineCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { StateView } from '@/components/StateView';
import { Radii, Spacing, Typography } from '@/constants/theme';
import { formatMinutesLabel } from '@/features/meditation/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import type { MeditationSession } from '@/types/domain';

export default function MeditationHistoryScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [sessions, setSessions] = useState<MeditationSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadSessions = useCallback(
    async (isRefresh = false) => {
      if (status !== 'authenticated') return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setErrorMsg(null);
      try {
        const list = await madhavaApi.listMeditationSessions();
        setSessions(list);
      } catch (error) {
        setErrorMsg(
          error instanceof ApiError
            ? error.message
            : 'Unable to load meditation history.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [status],
  );

  useFocusEffect(
    useCallback(() => {
      void loadSessions(false);
    }, [loadSessions]),
  );

  return (
    <ScreenContainer
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadSessions(true)}
            tintColor={palette.gold}
          />
        ),
      }}
    >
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
        <Text style={[Typography.h1, { color: palette.text }]}>
          Meditation History
        </Text>
      </View>

      {status !== 'authenticated' ? (
        <StateView
          mode="empty"
          icon="cloud-outline"
          title="Sign in to view history"
          message="Your meditation logs are stored in PostgreSQL cloud storage."
          actionLabel="Sign In"
          onActionPress={() => router.push('/auth/login')}
        />
      ) : loading ? (
        <StateView
          mode="loading"
          title="Loading sessions"
          message="Fetching your meditation history from PostgreSQL..."
        />
      ) : errorMsg ? (
        <StateView
          mode="error"
          title="Could not load history"
          message={errorMsg}
          actionLabel="Retry"
          onActionPress={() => void loadSessions(false)}
        />
      ) : sessions.length === 0 ? (
        <StateView
          mode="empty"
          icon="hourglass-outline"
          title="No recorded sessions yet"
          message="Complete a session on the Meditate tab and save it to your cloud account."
        />
      ) : (
        <View style={styles.list}>
          {sessions.map((session) => {
            const dateLabel = new Date(session.completedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });
            return (
              <DivineCard key={session.id} style={styles.card}>
                <View style={[styles.iconBox, { backgroundColor: palette.peacockSoft }]}>
                  <Ionicons name="leaf-outline" size={20} color={palette.peacockGreen} />
                </View>
                <View style={styles.info}>
                  <Text style={[Typography.h3, { color: palette.text }]}>
                    {formatMinutesLabel(session.durationSeconds)} Session
                  </Text>
                  <Text style={[Typography.caption, { color: palette.textSecondary }]}>
                    {session.audioTitle ?? 'Silent Session'} • {dateLabel}
                  </Text>
                  {session.note ? (
                    <Text style={[Typography.caption, { color: palette.textMuted }]}>
                      {session.note}
                    </Text>
                  ) : null}
                </View>
              </DivineCard>
            );
          })}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    gap: 2,
  },
});
