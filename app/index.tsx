/**
 * App Entry Point
 * Verifica o estado de autenticação e preferências para direcionar ao fluxo correto
 * 
 * Fluxo:
 * - Se tem token E tem preferências → /(tabs)
 * - Se tem token E NÃO tem preferências → /onboarding
 * - Se NÃO tem token → /onboarding (fluxo unificado com cadastro)
 */

import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AUTH_TOKEN_KEY = '@staygo:auth_token';
const ONBOARDING_COMPLETED_KEY = '@staygo:onboarding_completed';
const ONBOARDING_PREFERENCES_KEY = '@staygo:onboarding_preferences';

type AppState = 'loading' | 'tabs' | 'onboarding';

export default function AppIndex() {
  const [appState, setAppState] = useState<AppState>('loading');

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    try {
      // Verificar token de autenticação
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      
      // Verificar se o onboarding foi completado (preferências salvas)
      const preferencesJson = await AsyncStorage.getItem(ONBOARDING_PREFERENCES_KEY);
      const hasPreferences = preferencesJson ? JSON.parse(preferencesJson).completedAt !== null : false;

      if (token && hasPreferences) {
        // Usuário autenticado E com preferências → Ir para tabs
        setAppState('tabs');
      } else {
        // Não tem token ou não tem preferências → Ir para onboarding
        // (O onboarding agora inclui o cadastro)
        setAppState('onboarding');
      }
    } catch (error) {
      console.error('Erro ao verificar estado do app:', error);
      // Em caso de erro, ir para onboarding
      setAppState('onboarding');
    }
  };

  // Mostrar loading enquanto verifica o estado
  if (appState === 'loading') {
    return (
      <View className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size="large" color="#0E64D2" />
      </View>
    );
  }

  // Redirecionar baseado no estado
  if (appState === 'tabs') {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="onboarding" />;
}