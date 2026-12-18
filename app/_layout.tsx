import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { BookingProvider, OnboardingProvider, LocationProvider } from '@/contexts';
import { queryClient } from '@/config/queryClient';
import { initializeAuth } from '@/hooks/queries';

export default function RootLayout() {
  // Load the session from SecureStore (migrating legacy AsyncStorage tokens once)
  useEffect(() => {
    initializeAuth();
  }, []);

  return (
    <GestureHandlerRootView className="flex-1">
      <QueryClientProvider client={queryClient}>
        <OnboardingProvider>
          <LocationProvider>
          <BookingProvider>
            <Stack
              screenOptions={{
                headerShown: false,
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="register" />
              <Stack.Screen name="forgot-password" />
              <Stack.Screen name="reset-password" />
              <Stack.Screen name="(tabs)" />
            </Stack>
          </BookingProvider>
          </LocationProvider>
        </OnboardingProvider>
      </QueryClientProvider>
      <Toast />
    </GestureHandlerRootView>
  );
}
