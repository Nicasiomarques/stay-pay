/**
 * TabPageHeader
 * Title bar of a main tab (Favoritos, Reservas, Perfil). The title sits in the same
 * centered column as the page content, so heading and content stay aligned on desktop.
 */

import { View, Text } from 'react-native';
import type { ReactNode } from 'react';
import { PageContainer } from './PageContainer';

interface TabPageHeaderProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children?: ReactNode;
}

export function TabPageHeader({ title, subtitle, right, children }: TabPageHeaderProps) {
  return (
    <View className="bg-white border-b border-gray-200">
      <PageContainer gutter={24} style={{ paddingTop: 16, paddingBottom: 16 }}>
        <View className="flex-row items-center justify-between gap-4">
          <View className="flex-1">
            <Text className="text-[28px] font-bold text-gray-900" accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text className="text-sm text-gray-500 mt-1">{subtitle}</Text> : null}
          </View>
          {right}
        </View>
        {children}
      </PageContainer>
    </View>
  );
}
