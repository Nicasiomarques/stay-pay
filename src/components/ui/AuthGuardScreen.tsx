/**
 * AuthGuardScreen
 * Full screen component for routes that require authentication
 */

import { useCallback } from 'react';
import { View, Text, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock } from 'lucide-react-native';
import { Button } from './button';
import { colors } from '@theme';
import { useAuthSession } from '@/hooks/useAuthSession';

interface AuthGuardScreenProps {
  title?: string;
  message?: string;
  buttonText?: string;
  redirectTo?: string;
  onAuthenticated?: () => void;
}

export function AuthGuardScreen({
  title = 'Autenticação necessária',
  message = 'Inicie sessão para aceder a esta funcionalidade',
  buttonText = 'Iniciar sessão',
  redirectTo = '/auth',
}: AuthGuardScreenProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLoginPress = useCallback(() => {
    router.push(redirectTo === '/auth' ? { pathname: '/auth', params: { returnTo: pathname } } : redirectTo);
  }, [router, redirectTo, pathname]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      
      <View className="flex-1 justify-center items-center px-6">
        {/* Icon */}
        <View className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-8">
          <Lock size={48} color={colors.primary} strokeWidth={2} />
        </View>

        {/* Title */}
        <View>
          <Text className="text-2xl font-bold text-gray-900 mb-4 text-center">
            {title}
          </Text>
        </View>

        {/* Message */}
        <View>
          <Text className="text-base text-gray-500 text-center mb-10 max-w-[300px] leading-relaxed">
            {message}
          </Text>
        </View>

        {/* Button */}
        <View>
          <Button
            variant="primary"
            size="lg"
            onPress={handleLoginPress}
            className="w-full min-w-[240px]"
          >
            {buttonText}
          </Button>
        </View>
      </View>

    </SafeAreaView>
  );
}

/**
 * Hook to check authentication with loading state
 */
export function useAuthCheck() {
  return useAuthSession();
}

/**
 * Loading screen component
 */
export function AuthLoadingScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white justify-center items-center">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text className="mt-4 text-base text-gray-500">
        A verificar sessão...
      </Text>
    </SafeAreaView>
  );
}