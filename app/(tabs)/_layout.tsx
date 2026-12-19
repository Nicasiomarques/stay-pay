import { Tabs } from 'expo-router';
import { View, Pressable, Text, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { Compass, Heart, Calendar, User } from 'lucide-react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { shadows } from '@/utils/shadows';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { DesktopTopNav, type TabItemMeta } from '@/components/layout/DesktopTopNav';

/** Floating bar: 90% of the window on phones, capped on tablets so it does not stretch */
const TAB_BAR_MAX_WIDTH = 560;

const icons = {
  index: Compass,
  favorites: Heart,
  bookings: Calendar,
  profile: User,
};

const labels = {
  index: 'Explorar',
  favorites: 'Favoritos',
  bookings: 'Reservas',
  profile: 'Perfil',
};

const navItems: Record<string, TabItemMeta> = Object.fromEntries(
  (Object.keys(labels) as (keyof typeof labels)[]).map((name) => [name, { label: labels[name], icon: icons[name] }])
);

function CustomTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  // Live window width (re-renders on resize / rotation) instead of a module-level snapshot
  const { width: windowWidth } = useWindowDimensions();
  const tabBarWidth = Math.min(windowWidth * 0.9, TAB_BAR_MAX_WIDTH);

  return (
    <View
      className="absolute overflow-hidden"
      style={[
        {
          bottom: 24,
          width: tabBarWidth,
          left: (windowWidth - tabBarWidth) / 2,
          height: 64,
          borderRadius: 40,
        },
        shadows.tabBar,
      ]}
    >
      <BlurView
        intensity={100}
        tint="dark"
        blurMethod="dimezisBlurView"
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-around',
          borderRadius: 40,
          borderWidth: 1,
          borderColor: 'rgba(255, 255, 255, 0.15)',
        }}
      >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const Icon = icons[route.name as keyof typeof icons];
        const label = labels[route.name as keyof typeof labels];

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

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            className="flex-1 items-center justify-center py-2 min-h-[44px]"
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={label}
          >
            <View className="relative">
              <Icon
                size={22}
                color={isFocused ? '#FFFFFF' : '#A3A3A3'}
                strokeWidth={isFocused ? 2 : 1.5}
              />
            </View>
            <Text
              className={`text-[11px] font-medium mt-1 ${
                isFocused ? 'text-white' : 'text-gray-400'
              }`}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
      </BlurView>
    </View>
  );
}

export default function TabsLayout() {
  const { isDesktop } = useBreakpoint();

  return (
    <Tabs
      tabBar={(props) =>
        isDesktop ? <DesktopTopNav {...props} items={navItems} /> : <CustomTabBar {...props} />
      }
      screenOptions={{
        headerShown: false,
        // Desktop: navigation bar above the content (pushes it down, never overlaps it)
        tabBarPosition: isDesktop ? 'top' : 'bottom',
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
