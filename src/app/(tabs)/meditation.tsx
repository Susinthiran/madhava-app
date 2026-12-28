import { Ionicons } from '@expo/vector-icons';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import * as DocumentPicker from 'expo-document-picker';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { DivineCard } from '@/components/DivineCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { MEDITATION_DURATION_PRESETS } from '@/features/meditation/previewData';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';
import { ApiError } from '@/services/api/apiClient';
import { madhavaApi } from '@/services/api/madhavaApi';
import { useAuth } from '@/services/auth/authContext';
import { safeLogger } from '@/services/logging/safeLogger';
import { sanitizeText } from '@/utils/validation';

const TEMPLE_BELL_SOURCE = require('@/assets/audio/temple-bell.wav');

interface SelectedAudioTrack {
  readonly uri: string;
  readonly name: string;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function MeditationScreen() {
  const { palette } = useMadhavaTheme();
  const { status } = useAuth();
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(10 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<SelectedAudioTrack | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [bellEnabled, setBellEnabled] = useState(true);
  const shouldRingOnFinishRef = useRef(false);
  const pulse = useSharedValue(1);

  const player = useAudioPlayer(selectedTrack ? { uri: selectedTrack.uri } : null);
  const bellPlayer = useAudioPlayer(TEMPLE_BELL_SOURCE);

  const ringTempleBell = useCallback(async () => {
    try {
      bellPlayer.loop = false;
      bellPlayer.muted = false;
      await bellPlayer.seekTo(0);
      bellPlayer.play();
    } catch (err) {
      safeLogger.warn('Temple bell playback failed');
      void err;
    }
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      // Haptics unavailable on some devices/simulators
    }
  }, [bellPlayer]);

  // Configure peaceful audio playback mode (no microphone recording)
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      allowsRecording: false,
      interruptionMode: 'duckOthers',
    }).catch((err) => {
      safeLogger.warn('Audio mode setup skipped');
      void err;
    });
  }, []);

  // Keep player loop & mute state synchronized
  useEffect(() => {
    if (!selectedTrack) return;
    try {
      player.loop = true;
      player.muted = isMuted;
    } catch (err) {
      safeLogger.warn('Could not update audio player state');
      void err;
    }
  }, [player, selectedTrack, isMuted]);

  // Play / pause music alongside timer state
  useEffect(() => {
    if (!selectedTrack) return;
    try {
      if (isRunning) {
        player.play();
      } else {
        player.pause();
      }
    } catch (err) {
      safeLogger.warn('Audio playback toggle failed');
      void err;
    }
  }, [player, selectedTrack, isRunning]);

  // Gentle breathing halo animation
  useEffect(() => {
    pulse.value = withRepeat(
      withSequence(
        withTiming(isRunning ? 1.14 : 1.06, {
          duration: isRunning ? 2200 : 3000,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(0.96, {
          duration: isRunning ? 2200 : 3000,
          easing: Easing.inOut(Easing.ease),
        }),
      ),
      -1,
      true,
    );
  }, [isRunning, pulse]);

  // Countdown timer
  useEffect(() => {
    if (!isRunning) return;
    shouldRingOnFinishRef.current = true;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  // Ring temple bell once when countdown completes naturally
  useEffect(() => {
    if (remainingSeconds === 0 && !isRunning && shouldRingOnFinishRef.current) {
      shouldRingOnFinishRef.current = false;
      if (selectedTrack) {
        try {
          player.pause();
        } catch {
          // Ignore if player already paused
        }
      }
      if (bellEnabled) {
        void ringTempleBell();
      }
      setMessage('Meditation complete. Peace be with you — tap Save Session to record it.');
    }
  }, [remainingSeconds, isRunning, bellEnabled, ringTempleBell, selectedTrack, player]);

  const haloStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const handlePickAudio = async () => {
    setMessage(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const cleanName = sanitizeText(asset.name || 'Meditation Audio', 120);
      setSelectedTrack({
        uri: asset.uri,
        name: cleanName || 'Meditation Audio',
      });
      setIsMuted(false);
      setMessage(`Selected: ${cleanName}`);
    } catch (err) {
      safeLogger.error('Document picker failed', err);
      setMessage('Could not open audio picker. Please select an MP3, M4A, or WAV file.');
    }
  };

  const handleClearAudio = () => {
    try {
      player.pause();
    } catch {
      // Ignore if player already paused or unloaded
    }
    setSelectedTrack(null);
    setIsMuted(false);
    setMessage('Switched to Silent Session.');
  };

  const selectPreset = (minutes: number) => {
    if (isRunning) return;
    setSelectedMinutes(minutes);
    setRemainingSeconds(minutes * 60);
    setMessage(null);
  };

  const handleToggleRun = () => {
    if (!isRunning && remainingSeconds === 0) {
      setRemainingSeconds(selectedMinutes * 60);
      if (selectedTrack) {
        try {
          void player.seekTo(0);
        } catch {
          // Ignore seek errors on initial load
        }
      }
    }
    setMessage(null);
    setIsRunning((prev) => !prev);
  };

  const handleReset = () => {
    shouldRingOnFinishRef.current = false;
    setIsRunning(false);
    setRemainingSeconds(selectedMinutes * 60);
    if (selectedTrack) {
      try {
        player.pause();
        void player.seekTo(0);
      } catch {
        // Ignore reset errors
      }
    }
    setMessage(null);
  };

  const handleSaveSession = async () => {
    const elapsed = Math.max(0, selectedMinutes * 60 - remainingSeconds);
    if (elapsed < 10) {
      setMessage('Meditate for at least 10 seconds before saving.');
      return;
    }
    if (status !== 'authenticated') {
      setMessage('Please sign in so sessions save directly to PostgreSQL cloud storage.');
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      await madhavaApi.saveMeditationSession({
        durationSeconds: elapsed,
        // Save only track title metadata in cloud DB; audio file stays private on phone
        audioTitle: selectedTrack ? selectedTrack.name : 'Silent Session',
      });
      setIsRunning(false);
      setRemainingSeconds(selectedMinutes * 60);
      setMessage(`Saved ${Math.round(elapsed / 60) || 1} min session to cloud.`);
    } catch (error) {
      setMessage(
        error instanceof ApiError
          ? error.message
          : 'Could not save meditation session.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View>
          <Text style={[Typography.label, { color: palette.gold }]}>
            INNER STILLNESS
          </Text>
          <Text style={[Typography.h1, { color: palette.text }]}>
            Meditation
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/meditation/history')}
          accessibilityRole="button"
          accessibilityLabel="View meditation history"
          style={[
            styles.historyBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Ionicons name="time-outline" size={20} color={palette.gold} />
        </Pressable>
      </View>

      <View style={styles.timerSection}>
        <Animated.View
          style={[
            styles.outerHalo,
            haloStyle,
            {
              backgroundColor: palette.isDark
                ? 'rgba(213, 174, 89, 0.12)'
                : 'rgba(40, 124, 114, 0.12)',
            },
          ]}
        />
        <View
          style={[
            styles.timerCircle,
            {
              backgroundColor: palette.surface,
              borderColor: isRunning ? BrandColors.gold : palette.borderAccent,
            },
          ]}
        >
          <Text style={[styles.timerLabel, { color: palette.gold }]}>
            {isRunning ? 'MEDITATING' : 'READY'}
          </Text>
          <Text style={[styles.timerText, { color: palette.text }]}>
            {formatClock(remainingSeconds)}
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            {selectedTrack ? (isMuted ? 'Music muted' : 'Music ready') : 'Silent session'}
          </Text>
        </View>
      </View>

      {/* Preset Durations */}
      <View style={styles.presets}>
        {MEDITATION_DURATION_PRESETS.map((minutes) => {
          const active = minutes === selectedMinutes;
          return (
            <Pressable
              key={minutes}
              onPress={() => selectPreset(minutes)}
              disabled={isRunning}
              accessibilityRole="button"
              accessibilityState={{ selected: active, disabled: isRunning }}
              style={[
                styles.presetPill,
                {
                  backgroundColor: active ? BrandColors.gold : palette.surface,
                  borderColor: active ? BrandColors.gold : palette.border,
                  opacity: isRunning && !active ? 0.45 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  { color: active ? BrandColors.deepNavy : palette.text },
                ]}
              >
                {minutes}m
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Device Meditation Music Picker Card */}
      <DivineCard
        accent={selectedTrack ? 'peacock' : 'none'}
        style={styles.audioCard}
      >
        <View style={styles.audioTopRow}>
          <View style={[styles.audioIcon, { backgroundColor: palette.peacockSoft }]}>
            <Ionicons
              name={selectedTrack ? 'musical-note' : 'musical-notes-outline'}
              size={20}
              color={palette.isDark ? BrandColors.peacockLight : BrandColors.peacockGreen}
            />
          </View>
          <View style={styles.audioInfo}>
            <Text style={[Typography.label, { color: palette.gold }]}>
              MEDITATION MUSIC
            </Text>
            <Text
              numberOfLines={1}
              style={[Typography.h3, { color: palette.text }]}
            >
              {selectedTrack ? selectedTrack.name : 'Silent Session'}
            </Text>
            <Text style={[Typography.caption, { color: palette.textSecondary }]}>
              {selectedTrack
                ? 'Loops automatically while timer runs'
                : 'Choose MP3 / M4A / WAV from your phone'}
            </Text>
          </View>
        </View>

        <View style={styles.audioActions}>
          <Pressable
            onPress={() => void handlePickAudio()}
            accessibilityRole="button"
            accessibilityLabel="Choose meditation music from device"
            style={[
              styles.audioBtn,
              {
                backgroundColor: palette.goldSoft,
                borderColor: palette.borderAccent,
              },
            ]}
          >
            <Ionicons name="folder-open-outline" size={16} color={palette.gold} />
            <Text style={[styles.audioBtnText, { color: palette.gold }]}>
              {selectedTrack ? 'Change Music' : 'Choose Music'}
            </Text>
          </Pressable>

          {selectedTrack ? (
            <>
              <Pressable
                onPress={() => setIsMuted((prev) => !prev)}
                accessibilityRole="button"
                accessibilityLabel={isMuted ? 'Unmute music' : 'Mute music'}
                style={[
                  styles.smallIconBtn,
                  {
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Ionicons
                  name={isMuted ? 'volume-mute-outline' : 'volume-high-outline'}
                  size={18}
                  color={isMuted ? palette.statusWarning : palette.text}
                />
              </Pressable>
              <Pressable
                onPress={handleClearAudio}
                accessibilityRole="button"
                accessibilityLabel="Remove selected music"
                style={[
                  styles.smallIconBtn,
                  {
                    backgroundColor: palette.surfaceAlt,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Ionicons name="close-outline" size={20} color={palette.textSecondary} />
              </Pressable>
            </>
          ) : null}
        </View>
      </DivineCard>

      {/* Completion Temple Bell Card */}
      <DivineCard style={styles.bellCard}>
        <View style={[styles.audioIcon, { backgroundColor: palette.goldSoft }]}>
          <Ionicons
            name={bellEnabled ? 'notifications-outline' : 'notifications-off-outline'}
            size={20}
            color={palette.gold}
          />
        </View>
        <View style={styles.audioInfo}>
          <Text style={[Typography.h3, { color: palette.text }]}>
            Completion Bell
          </Text>
          <Text style={[Typography.caption, { color: palette.textSecondary }]}>
            Rings a gentle temple bell when timer ends
          </Text>
        </View>
        <Pressable
          onPress={() => void ringTempleBell()}
          accessibilityRole="button"
          accessibilityLabel="Test temple bell sound"
          style={[
            styles.testBellBtn,
            {
              backgroundColor: palette.surfaceAlt,
              borderColor: palette.borderAccent,
            },
          ]}
        >
          <Text style={[styles.testBellText, { color: palette.gold }]}>Test</Text>
        </Pressable>
        <Switch
          value={bellEnabled}
          onValueChange={setBellEnabled}
          trackColor={{ false: palette.border, true: BrandColors.peacockGreen }}
          thumbColor={BrandColors.cream}
        />
      </DivineCard>

      <View style={styles.controlsRow}>
        <PrimaryButton
          label={isRunning ? 'Pause' : 'Start'}
          icon={isRunning ? 'pause' : 'play'}
          onPress={handleToggleRun}
          style={styles.flexBtn}
        />
        <PrimaryButton
          label="Reset"
          icon="refresh-outline"
          variant="outline"
          onPress={handleReset}
        />
      </View>

      <PrimaryButton
        label="Save Session to Cloud"
        icon="cloud-upload-outline"
        variant="peacock"
        loading={saving}
        onPress={() => void handleSaveSession()}
      />

      {message ? (
        <DivineCard accent="gold" style={styles.msgCard}>
          <Ionicons name="information-circle-outline" size={18} color={palette.gold} />
          <Text style={[Typography.caption, { color: palette.text, flex: 1 }]}>
            {message}
          </Text>
        </DivineCard>
      ) : null}

      <PrimaryButton
        label="View Meditation History"
        icon="list-outline"
        variant="outline"
        onPress={() => router.push('/meditation/history')}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  historyBtn: {
    width: 42,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
  },
  outerHalo: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  timerCircle: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  timerText: {
    fontSize: 44,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  presets: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  presetPill: {
    flex: 1,
    height: 42,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  audioCard: {
    gap: Spacing.md,
  },
  audioTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  audioIcon: {
    width: 42,
    height: 42,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioInfo: {
    flex: 1,
    gap: 2,
  },
  audioActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  audioBtn: {
    flex: 1,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  audioBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  smallIconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  testBellBtn: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  testBellText: {
    fontSize: 12,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexBtn: {
    flex: 1,
  },
  msgCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 12,
  },
});
