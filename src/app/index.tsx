import { useEffect } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { PeacockFeatherEmblem } from '@/components/DivineArtwork';
import { ScreenContainer } from '@/components/ScreenContainer';
import { BrandColors, Spacing, Typography } from '@/constants/theme';
import { getPreferences } from '@/services/storage/preferencesStore';

export default function SplashScreenRoute() {
  const emblemOpacity = useSharedValue(0);
  const emblemScale = useSharedValue(0.86);
  const glowScale = useSharedValue(0.95);
  const textOpacity = useSharedValue(0);

  useEffect(() => {
    emblemOpacity.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });
    emblemScale.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.back(1.2)),
    });
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.12, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0.95, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      true,
    );
    textOpacity.value = withDelay(
      420,
      withTiming(1, { duration: 650, easing: Easing.out(Easing.cubic) }),
    );

    const timer = setTimeout(() => {
      const target = getPreferences().hasCompletedWelcome ? '/(tabs)' : '/welcome';
      router.replace(target);
    }, 2400);

    return () => clearTimeout(timer);
  }, [emblemOpacity, emblemScale, glowScale, textOpacity]);

  const emblemStyle = useAnimatedStyle(() => ({
    opacity: emblemOpacity.value,
    transform: [{ scale: emblemScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  return (
    <ScreenContainer
      scrollable={false}
      gradientColors={[BrandColors.deepNavy, '#162A52', BrandColors.deepNavy]}
      contentContainerStyle={styles.center}
    >
      <View style={styles.emblemWrap}>
        <Animated.View style={[styles.ambientGlow, glowStyle]} />
        <Animated.View style={emblemStyle}>
          <PeacockFeatherEmblem size={156} />
        </Animated.View>
      </View>

      <Animated.View style={[styles.brandBlock, textStyle]}>
        <Text style={styles.title}>MADHAVA</Text>
        <View style={styles.divider} />
        <Text style={styles.subtitle}>Your Divine Daily Companion</Text>
      </Animated.View>

      <Animated.Text style={[styles.footer, textStyle]}>
        Serenity • Discipline • Devotion
      </Animated.Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emblemWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  ambientGlow: {
    position: 'absolute',
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(213, 174, 89, 0.14)',
  },
  brandBlock: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.display,
    fontSize: 38,
    letterSpacing: 6,
    color: BrandColors.cream,
  },
  divider: {
    width: 56,
    height: 1.5,
    backgroundColor: BrandColors.gold,
    opacity: 0.85,
  },
  subtitle: {
    ...Typography.bodyMedium,
    color: BrandColors.goldLight,
    letterSpacing: 1,
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 52,
    ...Typography.label,
    color: BrandColors.slateMuted,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
