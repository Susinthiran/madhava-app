import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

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
  const [deletingId, setDeletingId] = useState<string | null>(null);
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

  const handleDeleteSession = (session: MeditationSession) => {
    Alert.alert(
      'Delete Meditation Session',
      `Remove this ${formatMinutesLabel(session.durationSeconds)} session from cloud storage?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setDeletingId(session.id);
            setErrorMsg(null);
            void madhavaApi
              .deleteMeditationSession(session.id)
              .then(() => {
                setSessions((prev) => prev.filter((item) => item.id !== session.id));
              })
              .catch((error) => {
                setErrorMsg(
                  error instanceof ApiError
                    ? error.message
                    : 'Could not delete meditation session.',
                );
              })
              .finally(() => {
                setDeletingId(null);
              });
          },
        },
      ],
    );
  };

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
      ) : errorMsg && sessions.length === 0 ? (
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
          {errorMsg ? (
            <DivineCard style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={18}
                color={palette.statusError}
              />
              <Text style={[Typography.caption, { color: palette.statusError, flex: 1 }]}>
                {errorMsg}
              </Text>
            </DivineCard>
          ) : null}

          {sessions.map((session) => {
            const isDeleting = deletingId === session.id;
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
                <Pressable
                  onPress={() => handleDeleteSession(session)}
                  disabled={isDeleting}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${formatMinutesLabel(session.durationSeconds)} session`}
                  hitSlop={8}
                  style={[
                    styles.deleteBtn,
                    {
                      backgroundColor: 'rgba(224, 122, 122, 0.14)',
                      borderColor: 'rgba(224, 122, 122, 0.3)',
                    },
                  ]}
                >
                  {isDeleting ? (
                    <ActivityIndicator size="small" color={palette.statusError} />
                  ) : (
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={palette.statusError}
                    />
                  )}
                </Pressable>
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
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
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
