/**
 * AuthRequired Component
 * Reusable component that shows authentication required message
 * when user is not logged in
 */

import { useCallback, useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Animatable from 'react-native-animatable';
import { useRouter } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { Button } from './button';
import { colors } from '@theme';

interface AuthRequiredProps {
  title?: string;
  message?: string;
  buttonText?: string;
  onLoginPress?: () => void;
}

const AUTH_TOKEN_KEY = '@staygo:auth_token';

export function AuthRequired({
  title = 'Autenticação necessária',
  message = 'Você precisa fazer login para acessar este recurso',
  buttonText = 'Fazer Login',
  onLoginPress,
}: AuthRequiredProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  const handleLoginPress = useCallback(() => {
    if (onLoginPress) {
      onLoginPress();
    } else {
      // Navigate to login - for now navigate to onboarding
      router.push('/onboarding');
    }
  }, [onLoginPress, router]);

  return (
    <Animatable.View
      animation="fadeIn"
      duration={500}
      className="flex-1 justify-center items-center p-6"
    >
      {/* Icon */}
      <Animatable.View
        animation="pulse"
        duration={1500}
        iterationCount="infinite"
        className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-6"
      >
        <Lock size={36} color={colors.primary} strokeWidth={2} />
      </Animatable.View>

      {/* Title */}
      <Text className="text-xl font-bold text-gray-900 mb-3 text-center">
        {title}
      </Text>

      {/* Message */}
      <Text className="text-sm text-gray-500 text-center mb-8 max-w-[280px]">
        {message}
      </Text>

      {/* Button */}
      <Button
        variant="primary"
        size="lg"
        onPress={handleLoginPress}
        className="w-full max-w-[240px]"
      >
        {buttonText}
      </Button>
    </Animatable.View>
  );
}

/**
 * Hook to check if user is authenticated
 */
export function useIsAuthenticated() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        setIsAuthenticated(!!token);
      } catch (error) {
        console.error('Error checking auth:', error);
        setIsAuthenticated(false);
      }
    };

    checkAuth();
  }, []);

  return isAuthenticated;
}

/**
 * AuthGuard Component
 * Wrapper component that shows AuthRequired when not authenticated
 */
interface AuthGuardProps {
  children: React.ReactNode;
  fallback?: 'loading' | 'component';
  LoadingComponent?: React.ReactNode;
}

export function AuthGuard({
  children,
  fallback = 'loading',
  LoadingComponent,
}: AuthGuardProps) {
  const isAuthenticated = useIsAuthenticated();

  if (isAuthenticated === null) {
    if (fallback === 'loading') {
      return (
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }
    return <>{LoadingComponent}</>;
  }

  if (!isAuthenticated) {
    return <AuthRequired />;
  }

  return <>{children}</>;
}