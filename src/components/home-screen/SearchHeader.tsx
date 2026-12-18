import React, { useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Image } from 'expo-image';
import * as Animatable from 'react-native-animatable';
import { BlurView } from 'expo-blur';
import { Search, MapPin, Building2, Clock } from 'lucide-react-native';
import { haptics } from '@/utils/haptics';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SearchHeaderProps {
  onSearchPress: () => void;
  userName?: string;
  location?: string;
  mode?: 'hotels' | 'pensoes';
  onModeChange?: (mode: 'hotels' | 'pensoes') => void;
}

export function SearchHeader({
  onSearchPress,
  userName,
  location = 'Angola',
  mode = 'hotels',
  onModeChange,
}: SearchHeaderProps) {
  const searchBarRef = useRef<any>(null);

  const handlePressIn = () => {
    searchBarRef.current?.animate?.({ 0: { scale: 1 }, 1: { scale: 0.98 } }, 100);
  };

  const handlePressOut = () => {
    searchBarRef.current?.animate?.({ 0: { scale: 0.98 }, 1: { scale: 1 } }, 100);
  };

  const handlePress = () => {
    haptics.light();
    onSearchPress();
  };

  // Determine greeting based on auth status
  const greeting = userName
    ? `Oie, ${userName}! Diz-nos para onde`
    : 'Descubre o teu próximo';

  return (
    <View
      style={{
        height: SCREEN_HEIGHT * 0.3,
        overflow: 'hidden',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24
      }}
    >
      <View className="flex-1 w-full">
        <Image
          source={{
            uri: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
          }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        {/* Dark Overlay */}
        <View className="absolute inset-0 bg-black/50" />

        {/* Content */}
        <View className="flex-1 px-5 pt-12 pb-4 justify-between">
          {/* Location Badge - Animated */}
          <Animatable.View
            animation="fadeInDown"
            duration={400}
            className="flex-row items-center"
          >
            <MapPin size={16} color="#fff" strokeWidth={2} />
            <Text className="text-white text-sm font-medium ml-1">{location}</Text>
          </Animatable.View>

          {/* Greeting Text - Animated */}
          <Animatable.View animation="fadeInUp" delay={100} duration={400} className="mb-4">
            <Text className="text-white text-2xl font-bold">
              {greeting}
            </Text>
            <Text className="text-white text-2xl font-bold">
              {userName ? 'queres ir' : 'destino'}
            </Text>
          </Animatable.View>

          {/* Mode Toggle - Hotels / Por Hora */}
          {onModeChange && (
            <Animatable.View
              animation="fadeIn"
              delay={200}
              duration={400}
              className="mb-3"
            >
              <BlurView
                intensity={30}
                tint="light"
                blurMethod="dimezisBlurView"
                style={{
                  borderRadius: 9999,
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  flexDirection: 'row',
                  padding: 4,
                }}
              >
                <Pressable
                  onPress={() => {
                    haptics.light();
                    onModeChange('hotels');
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: mode === 'hotels' }}
                  className={`flex-1 flex-row items-center justify-center py-2.5 px-4 rounded-full ${
                    mode === 'hotels' ? 'bg-white' : ''
                  }`}
                >
                  <Building2
                    size={16}
                    color={mode === 'hotels' ? '#0E64D2' : '#fff'}
                    strokeWidth={2}
                  />
                  <Text
                    className={`ml-2 text-sm font-semibold ${
                      mode === 'hotels' ? 'text-primary' : 'text-white'
                    }`}
                  >
                    Hotéis
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    haptics.light();
                    onModeChange('pensoes');
                  }}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: mode === 'pensoes' }}
                  className={`flex-1 flex-row items-center justify-center py-2.5 px-4 rounded-full ${
                    mode === 'pensoes' ? 'bg-white' : ''
                  }`}
                >
                  <Clock
                    size={16}
                    color={mode === 'pensoes' ? '#8B5CF6' : '#fff'}
                    strokeWidth={2}
                  />
                  <Text
                    className={`ml-2 text-sm font-semibold ${
                      mode === 'pensoes' ? 'text-purple-600' : 'text-white'
                    }`}
                  >
                    Por hora
                  </Text>
                </Pressable>
              </BlurView>
            </Animatable.View>
          )}

          {/* Glass Search Bar with Blur - Animated */}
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
              style={{
                borderRadius: 9999,
                borderWidth: 1,
                borderColor: 'rgba(255, 255, 255, 0.3)',
              }}
            >
              <TouchableOpacity
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                onPress={handlePress}
                activeOpacity={1}
                className="flex-row items-center py-3.5 px-4"
                accessibilityRole="search"
                accessibilityLabel={mode === 'pensoes' ? 'Pesquisar pensões' : 'Pesquisar locais'}
              >
                <Search size={20} color="#fff" strokeWidth={2} />
                <View className="flex-1 ml-3">
                  <Text className="text-white text-base font-medium">
                    {mode === 'pensoes' ? 'Pesquisar pensões' : 'Pesquisar locais'}
                  </Text>
                  <Text className="text-white/70 text-xs">
                    {mode === 'pensoes' ? 'Duração • Localização' : 'Datas • Número de hóspedes'}
                  </Text>
                </View>
              </TouchableOpacity>
            </BlurView>
          </Animatable.View>
        </View>
      </View>
    </View>
  );
}
