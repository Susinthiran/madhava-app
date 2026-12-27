import { Ionicons } from '@expo/vector-icons';
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandColors, Radii, Spacing } from '@/constants/theme';
import { useMadhavaTheme } from '@/hooks/useMadhavaTheme';

type BottomTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>['tabBar']>
>[0];

type TabMeta = {
  label: string;
  activeIcon: keyof typeof Ionicons.glyphMap;
  inactiveIcon: keyof typeof Ionicons.glyphMap;
};

const TAB_CONFIG: Record<string, TabMeta> = {
  index: {
    label: 'Home',
    activeIcon: 'home',
    inactiveIcon: 'home-outline',
  },
  habits: {
    label: 'Habits',
    activeIcon: 'checkmark-circle',
    inactiveIcon: 'checkmark-circle-outline',
  },
  meditation: {
    label: 'Meditate',
    activeIcon: 'leaf',
    inactiveIcon: 'leaf-outline',
  },
  progress: {
    label: 'Progress',
    activeIcon: 'analytics',
    inactiveIcon: 'analytics-outline',
  },
  divine: {
    label: 'Divine',
    activeIcon: 'sparkles',
    inactiveIcon: 'sparkles-outline',
  },
};

export function CustomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: BottomTabBarProps) {
  const { palette } = useMadhavaTheme();
  const safeInsets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, safeInsets.bottom, Spacing.sm);

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: palette.tabBarBackground,
          borderTopColor: palette.tabBarBorder,
          paddingBottom: bottomInset,
        },
      ]}
    >
      {state.routes.map((route, index) => {
        const meta = TAB_CONFIG[route.name] ?? {
          label: route.name,
          activeIcon: 'ellipse' as const,
          inactiveIcon: 'ellipse-outline' as const,
        };
        const isFocused = state.index === index;
        const descriptor = descriptors[route.key];

        const onPress = () => {
          const event = emitter.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        const onLongPress = () => {
          emitter.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const activeColor = palette.isDark ? BrandColors.gold : BrandColors.peacockGreen;
        const tint = isFocused ? activeColor : palette.textMuted;

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={descriptor?.options.tabBarAccessibilityLabel ?? meta.label}
            onPress={onPress}
            onLongPress={onLongPress}
            style={styles.tabButton}
          >
            <View
              style={[
                styles.iconPill,
                isFocused && {
                  backgroundColor: palette.isDark
                    ? 'rgba(213, 174, 89, 0.14)'
                    : 'rgba(40, 124, 114, 0.12)',
                },
              ]}
            >
              <Ionicons
                name={isFocused ? meta.activeIcon : meta.inactiveIcon}
                size={22}
                color={tint}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                {
                  color: tint,
                  fontWeight: isFocused ? '700' : '500',
                },
              ]}
            >
              {meta.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    elevation: 10,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 50,
  },
  iconPill: {
    width: 44,
    height: 30,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    letterSpacing: 0.2,
  },
});
