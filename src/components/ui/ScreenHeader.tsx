/**
 * ScreenHeader
 * Standard stack-screen header: back button (44pt target, accessible) + title.
 * Falls back to `fallbackHref` when there is no screen to go back to (deep link / web refresh).
 */

import { View, Text, Pressable } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { PageContainer } from '@/components/layout/PageContainer';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  fallbackHref?: Href;
  right?: React.ReactNode;
}

export function ScreenHeader({ title, subtitle, onBack, fallbackHref = '/(tabs)', right }: ScreenHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) return onBack();
    if (router.canGoBack()) router.back();
    else router.replace(fallbackHref);
  };

  return (
    <View className="bg-white border-b border-gray-200">
    {/* Content aligned with the page column on wide screens */}
    <PageContainer style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8 }}>
      <Pressable
        onPress={handleBack}
        className="w-11 h-11 items-center justify-center rounded-full active:bg-gray-100"
        accessibilityRole="button"
        accessibilityLabel="Voltar"
        hitSlop={4}
      >
        <ArrowLeft size={24} color="#171717" strokeWidth={2} />
      </Pressable>
      <View className="flex-1 ml-1">
        <Text className="text-lg font-semibold text-gray-900" numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-sm text-gray-500" numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ?? <View className="w-11" />}
    </PageContainer>
    </View>
  );
}
