import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { Search, MapPin } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';
import { useBreakpoint } from '@/hooks/useBreakpoint';
import { PageContainer } from '@/components/layout/PageContainer';
import { SearchModeToggle } from '@/components/search/SearchModeToggle';
import { InlineSearchForm } from '@/components/search/InlineSearchForm';
import type { SearchMode } from '@/utils/filters';

interface SearchHeaderProps {
  /** Phones: opens the full-screen search */
  onSearchPress: () => void;
  /** Tablet/desktop: submits the inline search form */
  onSubmitSearch?: (location: string) => void;
  userName?: string;
  location?: string;
  mode?: SearchMode;
  onModeChange?: (mode: SearchMode) => void;
}

const HERO_IMAGE = 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1600&q=80';

/**
 * Home hero with the booking search. Layout uses inline styles on Animatable.View
 * (NativeWind ignores className there, so the badge icon and text used to stack).
 * Height is a minimum, not a fixed value, so the search bar is never clipped
 * (at 1024×640 the old fixed 30%-of-screen height cut it off).
 */
export function SearchHeader({
  onSearchPress,
  onSubmitSearch,
  userName,
  location = 'Angola',
  mode = 'hotels',
  onModeChange,
}: SearchHeaderProps) {
  const searchBarRef = useRef<any>(null);
  const { height: windowHeight } = useWindowDimensions();
  const { isWide } = useBreakpoint();
  const inline = isWide && !!onSubmitSearch;

  const handlePress = () => {
    haptics.light();
    onSearchPress();
  };

  const title = userName ? `Oie, ${userName}! Diz-nos para onde queres ir` : 'Descobre o teu próximo destino';
  const subtitle =
    mode === 'hourly'
      ? 'Pensões com estadia por hora, perto de ti.'
      : 'Hotéis e alojamentos em Angola, com reserva e pagamento na app.';

  return (
    <View
      style={{
        minHeight: inline ? 300 : Math.max(windowHeight * 0.3, 280),
        overflow: inline ? 'visible' : 'hidden',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        zIndex: 10,
      }}
    >
      <View style={[StyleSheet.absoluteFill, { borderBottomLeftRadius: 24, borderBottomRightRadius: 24, overflow: 'hidden' }]}>
        <Image source={{ uri: HERO_IMAGE }} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
        <View className="absolute inset-0 bg-black/55" />
      </View>

      <PageContainer gutter={inline ? 24 : 20} style={{ flex: 1 }}>
        <View
          style={{
            flex: 1,
            paddingTop: inline ? 28 : 48,
            paddingBottom: inline ? 32 : 16,
            justifyContent: inline ? 'center' : 'space-between',
            maxWidth: inline ? 760 : undefined,
          }}
        >
          <Animatable.View animation="fadeInDown" duration={400} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MapPin size={16} color="#fff" strokeWidth={2} />
            <Text className="text-white text-sm font-medium ml-1">{location}</Text>
          </Animatable.View>

          <Animatable.View animation="fadeInUp" delay={100} duration={400} style={{ marginTop: 8, marginBottom: 16 }}>
            <Text
              className={`text-white font-bold ${inline ? 'text-4xl' : 'text-2xl'}`}
              accessibilityRole="header"
            >
              {title}
            </Text>
            {inline ? <Text className="text-white/90 text-base mt-2">{subtitle}</Text> : null}
          </Animatable.View>

          {onModeChange && (
            <View style={{ marginBottom: 12, maxWidth: inline ? 360 : undefined }}>
              <SearchModeToggle mode={mode} onChange={onModeChange} variant="glass" />
            </View>
          )}

          {inline ? (
            <View className="bg-white rounded-2xl p-3" style={{ zIndex: 20 }}>
              <InlineSearchForm
                onSearch={(q) => onSubmitSearch?.(q)}
                placeholder={mode === 'hourly' ? 'Onde procura uma pensão?' : 'Cidade, bairro ou nome do hotel'}
              />
            </View>
          ) : (
            <Animatable.View
              ref={searchBarRef}
              animation="fadeIn"
              delay={300}
              duration={400}
              style={{ borderRadius: 9999, overflow: 'hidden' }}
            >
              <BlurView
                intensity={30}
                tint="light"
                blurMethod="dimezisBlurView"
                style={{ borderRadius: 9999, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)' }}
              >
                <TouchableOpacity
                  onPressIn={() => searchBarRef.current?.animate?.({ 0: { scale: 1 }, 1: { scale: 0.98 } }, 100)}
                  onPressOut={() => searchBarRef.current?.animate?.({ 0: { scale: 0.98 }, 1: { scale: 1 } }, 100)}
                  onPress={handlePress}
                  activeOpacity={1}
                  className="flex-row items-center py-3.5 px-4 min-h-[56px]"
                  accessibilityRole="search"
                  accessibilityLabel={mode === 'hourly' ? 'Pesquisar pensões' : 'Pesquisar alojamentos'}
                >
                  <Search size={20} color="#fff" strokeWidth={2} />
                  <View className="flex-1 ml-3">
                    <Text className="text-white text-base font-medium">
                      {mode === 'hourly' ? 'Pesquisar pensões' : 'Pesquisar alojamentos'}
                    </Text>
                    {/* Search takes a destination or property name; dates and guests are chosen on the property */}
                    <Text className="text-white/80 text-xs">Cidade, bairro ou nome</Text>
                  </View>
                </TouchableOpacity>
              </BlurView>
            </Animatable.View>
          )}
        </View>
      </PageContainer>
    </View>
  );
}
