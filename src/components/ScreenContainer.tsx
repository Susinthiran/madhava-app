import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

interface ScreenContainerProps {
  children: ReactNode;
  scrollable?: boolean;
  edges?: Edge[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollViewProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
  gradientColors?: readonly [string, string, ...string[]];
}

export function ScreenContainer({
  children,
  scrollable = true,
  edges = ['top', 'left', 'right'],
  contentContainerStyle,
  scrollViewProps,
  gradientColors,
}: ScreenContainerProps) {
  const { palette } = useMadhavaTheme();

  const colors: readonly [string, string, ...string[]] = gradientColors
    ? gradientColors
    : palette.isDark
      ? ['#101C39', '#142548', '#101C39']
      : ['#FFF8E7', '#FBF1DA', '#FFF8E7'];

  return (
    <LinearGradient colors={colors} style={styles.flex}>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <SafeAreaView edges={edges} style={styles.flex}>
        {scrollable ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
            keyboardShouldPersistTaps="handled"
            {...scrollViewProps}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, contentContainerStyle]}>{children}</View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    gap: Spacing.base,
  },
});
