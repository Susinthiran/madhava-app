import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { KrishnaFluteIllustration } from '@/components/DivineArtwork';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BrandColors, Radii, Spacing, Typography } from '@/constants/theme';
import { updatePreferences } from '@/services/storage/preferencesStore';

const HIGHLIGHTS = [
  {
    icon: 'sunny-outline' as const,
    text: 'Build sacred daily habits with multi-month intentions',
  },
  {
    icon: 'leaf-outline' as const,
    text: 'Meditate peacefully with a calm timer & local music',
  },
  {
    icon: 'shield-checkmark-outline' as const,
    text: 'Private & offline-first by design on your Android device',
  },
];

export default function WelcomeScreen() {
  const heroOpacity = useSharedValue(0);
  const heroY = useSharedValue(18);
  const contentOpacity = useSharedValue(0);

  useEffect(() => {
    heroOpacity.value = withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) });
    heroY.value = withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) });
    contentOpacity.value = withDelay(
      260,
      withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }),
    );
  }, [contentOpacity, heroOpacity, heroY]);

  const heroStyle = useAnimatedStyle(() => ({
    opacity: heroOpacity.value,
    transform: [{ translateY: heroY.value }],
  }));

  const bodyStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const handleBegin = () => {
    updatePreferences({ hasCompletedWelcome: true });
    router.replace('/auth/login');
  };

  return (
    <ScreenContainer
      scrollable={true}
      gradientColors={[BrandColors.deepNavy, '#182E58', BrandColors.deepNavy]}
      contentContainerStyle={styles.container}
    >
      <View style={styles.topBadge}>
        <Ionicons name="sparkles" size={13} color={BrandColors.goldLight} />
        <Text style={styles.badgeText}>OM NAMO BHAGAVATE VASUDEVAYA</Text>
      </View>

      <Animated.View style={[styles.heroWrap, heroStyle]}>
        <KrishnaFluteIllustration width={250} height={250} />
      </Animated.View>

      <Animated.View style={[styles.copyWrap, bodyStyle]}>
        <Text style={styles.heading}>Welcome to MADHAVA</Text>
        <Text style={styles.subheading}>
          Cultivate stillness, joyful discipline, and quiet devotion—one peaceful day at a time.
        </Text>

        <View style={styles.list}>
          {HIGHLIGHTS.map((item) => (
            <View key={item.text} style={styles.listRow}>
              <View style={styles.iconWrap}>
                <Ionicons name={item.icon} size={18} color={BrandColors.goldLight} />
              </View>
              <Text style={styles.listText}>{item.text}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.ctaWrap, bodyStyle]}>
        <PrimaryButton
          label="Begin Your Journey"
          icon="arrow-forward"
          onPress={handleBegin}
        />
        <Text style={styles.note}>
          Stage 1 preview • No account or permissions required yet
        </Text>
      </Animated.View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  topBadge: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: 'rgba(213, 174, 89, 0.35)',
    backgroundColor: 'rgba(213, 174, 89, 0.08)',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1.1,
    color: BrandColors.goldLight,
  },
  heroWrap: {
    alignItems: 'center',
    marginVertical: Spacing.sm,
  },
  copyWrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  heading: {
    ...Typography.h1,
    fontSize: 28,
    color: BrandColors.cream,
    textAlign: 'center',
  },
  subheading: {
    ...Typography.body,
    color: '#C8D3E6',
    textAlign: 'center',
    maxWidth: 320,
  },
  list: {
    width: '100%',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radii.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(213, 174, 89, 0.16)',
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(40, 124, 114, 0.28)',
  },
  listText: {
    ...Typography.caption,
    fontSize: 13.5,
    color: BrandColors.cream,
    flex: 1,
  },
  ctaWrap: {
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  note: {
    ...Typography.caption,
    fontSize: 12,
    color: BrandColors.slateMuted,
    textAlign: 'center',
  },
});
