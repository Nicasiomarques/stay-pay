/**
 * AuthRequired Component
 * Reusable component that shows authentication required message
 * when user is not logged in
 */

import { useCallback } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { useRouter, usePathname } from 'expo-router';
import { Lock } from 'lucide-react-native';
import { Button } from './button';
import { colors } from '@theme';
import { useAuthSession } from '@/hooks/useAuthSession';

interface AuthRequiredProps {
  title?: string;
  message?: string;
  buttonText?: string;
  onLoginPress?: () => void;
}

export function AuthRequired({
  title = 'Autenticação necessária',
  message = 'Inicie sessão para aceder a esta funcionalidade',
  buttonText = 'Iniciar sessão',
  onLoginPress,
}: AuthRequiredProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLoginPress = useCallback(() => {
    if (onLoginPress) {
      onLoginPress();
    } else {
      // Navigate to login screen and come back here afterwards
      router.push({ pathname: '/auth', params: { returnTo: pathname } });
    }
  }, [onLoginPress, router, pathname]);

  return (
    <Animatable.View
      animation="fadeIn"
      duration={500}
      className="flex-1 justify-center items-center p-6"
    >
      {/* Icon */}
      <View className="w-20 h-20 rounded-full bg-blue-50 items-center justify-center mb-6">
          <Lock size={36} color={colors.primary} strokeWidth={2} />
        </View>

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
  return useAuthSession();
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