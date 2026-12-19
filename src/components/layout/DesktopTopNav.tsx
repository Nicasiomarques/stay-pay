/**
 * DesktopTopNav
 * Tab navigation for desktop widths (≥ 1024 px): a top bar with the brand and the same
 * four destinations as the mobile tab bar (Explorar, Favoritos, Reservas, Perfil).
 */

import { View, Text, Pressable } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import type { ComponentType } from 'react';
import { PageContainer } from './PageContainer';
import { colors } from '@theme';

export interface TabItemMeta {
  label: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

interface DesktopTopNavProps extends Pick<BottomTabBarProps, 'state' | 'emitter' | 'navigateToTab'> {
  items: Record<string, TabItemMeta>;
}

export function DesktopTopNav({ state, emitter, navigateToTab, items }: DesktopTopNavProps) {
  const goHome = () => {
    const home = state.routes.find((r) => r.name === 'index');
    if (home) navigateToTab(home.key);
  };

  return (
    <View
      className="bg-white border-b border-gray-200"
      accessibilityRole="navigation"
      accessibilityLabel="Navegação principal"
    >
      <PageContainer gutter={24}>
        <View className="h-16 flex-row items-center justify-between">
          <Pressable
            onPress={goHome}
            className="flex-row items-center gap-2 min-h-[44px] pr-2 rounded-lg"
            accessibilityRole="link"
            accessibilityLabel="StayGo, página inicial"
          >
            <View className="w-9 h-9 rounded-xl bg-primary items-center justify-center">
              <Text className="text-lg font-bold text-white">S</Text>
            </View>
            <Text className="text-lg font-bold text-gray-900">StayGo</Text>
          </Pressable>

          <View className="flex-row items-center gap-1">
            {state.routes.map((route, index) => {
              const meta = items[route.name];
              if (!meta) return null;
              const isFocused = state.index === index;
              const Icon = meta.icon;

              const onPress = () => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!isFocused && !event.defaultPrevented) navigateToTab(route.key);
              };

              return (
                <Pressable
                  key={route.key}
                  onPress={onPress}
                  className={`flex-row items-center gap-2 h-11 px-4 rounded-full ${
                    isFocused ? 'bg-blue-50' : 'hover:bg-gray-100'
                  }`}
                  accessibilityRole="link"
                  accessibilityState={{ selected: isFocused }}
                  accessibilityLabel={meta.label}
                >
                  <Icon
                    size={18}
                    color={isFocused ? colors.primary : colors.gray600}
                    strokeWidth={isFocused ? 2.25 : 1.75}
                  />
                  <Text
                    className={`text-sm ${isFocused ? 'font-semibold text-primary' : 'font-medium text-gray-700'}`}
                  >
                    {meta.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </PageContainer>
    </View>
  );
}
