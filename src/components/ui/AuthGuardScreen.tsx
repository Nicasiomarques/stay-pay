/**
 * AuthGuardScreen
 * Full screen component for routes that require authentication
 */

import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Animatable from 'react-native-animatable';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock } from 'lucide-react-native';
import { Button } from '@/components/ui';
import { colors } from '@theme';

const AUTH_TOKEN_KEY = '@staygo:auth_token';

interface AuthGuardScreenProps {
  title?: string;
  message?: string;
  buttonText?: string;
  redirectTo?: string;
  onAuthenticated?: () => void;
}

/**
 * Check if user is authenticated
 */
async function checkAuthentication(): Promise<boolean> {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    return !!token;
  } catch (error) {
    console.error('Error checking auth:', error);
    return false;
  }
}

export function AuthGuardScreen({
  title = 'Autenticação necessária',
  message = 'Você precisa fazer login para acessar este recurso',
  buttonText = 'Fazer Login',
  redirectTo = '/onboarding',
}: AuthGuardScreenProps) {
  const router = useRouter();

  const handleLoginPress = useCallback(() => {
    router.push(redirectTo);
  }, [router, redirectTo]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View className="flex-1 justify-center items-center px-6">
        {/* Icon */}
        <Animatable.View
          animation="pulse"
          duration={1500}
          iterationCount="infinite"
          className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-8"
        >
          <Lock size={48} color={colors.primary} strokeWidth={2} />
        </Animatable.View>

        {/* Title */}
        <Animatable.View animation="fadeInDown" duration={500} delay={200}>
          <Text className="text-2xl font-bold text-gray-900 mb-4 text-center">
            {title}
          </Text>
        </Animatable.View>

        {/* Message */}
        <Animatable.View animation="fadeInDown" duration={500} delay={400}>
          <Text className="text-base text-gray-500 text-center mb-10 max-w-[300px] leading-relaxed">
            {message}
          </Text>
        </Animatable.View>

        {/* Button */}
        <Animatable.View animation="fadeInUp" duration={500} delay={600}>
          <Button
            variant="primary"
            size="lg"
            onPress={handleLoginPress}
            className="w-full min-w-[240px]"
          >
            {buttonText}
          </Button>
        </Animatable.View>
      </View>

      {/* Decorative element at bottom */}
      <Animatable.View 
        animation="fadeIn" 
        duration={1000} 
        delay={800}
        className="absolute bottom-12 left-0 right-0 items-center"
      >
        <View className="flex-row items-center gap-2">
          <View className="w-2 h-2 rounded-full bg-gray-300" />
          <View className="w-2 h-2 rounded-full bg-gray-300" />
          <View className="w-2 h-2 rounded-full bg-primary" />
        </View>
      </Animatable.View>
    </SafeAreaView>
  );
}

/**
 * Hook to check authentication with loading state
 */
export function useAuthCheck() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;

    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        if (mounted) {
          setIsAuthenticated(!!token);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        if (mounted) {
          setIsAuthenticated(false);
        }
      }
    };

    checkAuth();

    return () => {
      mounted = false;
    };
  }, []);

  return isAuthenticated;
}

/**
 * Loading screen component
 */
export function AuthLoadingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white justify-center items-center">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text className="mt-4 text-base text-gray-500">
        Verificando autenticação...
      </Text>
    </SafeAreaView>
  );
}