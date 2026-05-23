import '../global.css';

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { BookingProvider, OnboardingProvider, LocationProvider } from '@/contexts';
import { queryClient } from '@/config/queryClient';
import { initializeAuth } from '@/hooks/queries';

// NOTE: MirageJS disabled - using real NestJS backend at http://192.168.100.40:3000/api/v1
// To re-enable MirageJS for local testing, uncomment the following lines:
// import { makeServer } from '@/mocks';
// if (__DEV__) {
//   makeServer({ environment: 'development' });
// }

export default function RootLayout() {
  // Initialize auth from AsyncStorage on app start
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
