/**
 * App Entry Point
 * Verifica o estado de autenticação e preferências para direcionar ao fluxo correto
 * 
 * Fluxo:
 * - Se tem token E tem preferências → /(tabs) (home com experiência completa)
 * - Se tem token E NÃO tem preferências → /onboarding (completar preferências)
 * - Se NÃO tem token → /(tabs) (home pública - browse sem autenticação)
 * 
 * A Home screen é um recurso público. Usuários não autenticados podem navegar hotéis.
 * Ações protegidas (favoritos, reservas, perfil) mostram prompt de login.
 */

import { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isAuthenticated } from '@/hooks/queries';

const ONBOARDING_PREFERENCES_KEY = '@staygo:onboarding_preferences';

type AppState = 'loading' | 'tabs' | 'onboarding';

async function resolveAppState(): Promise<AppState> {
  try {
    // Verificar token de autenticação
    const hasSession = await isAuthenticated();

    if (!hasSession) {
      // Usuário não autenticado → Ir direto para Home (experiência pública)
      // Pode navegar hotéis sem login; ações protegidas pedem autenticação
      return 'tabs';
    }

    // Verificar se o onboarding foi completado (preferências salvas)
    const preferencesJson = await AsyncStorage.getItem(ONBOARDING_PREFERENCES_KEY);
    const hasPreferences = preferencesJson ? JSON.parse(preferencesJson).completedAt !== null : false;

    if (hasPreferences) {
      // Usuário autenticado E com preferências → Ir para tabs (experiência completa)
      return 'tabs';
    } else {
      // Autenticado mas sem preferências → Completar onboarding
      return 'onboarding';
    }
  } catch (error) {
    if (__DEV__) console.warn('Erro ao verificar estado do app:', error);
    // Em caso de erro, ir para tabs (home pública) em vez de onboarding
    return 'tabs';
  }
}

export default function AppIndex() {
  const [appState, setAppState] = useState<AppState>('loading');

  useEffect(() => {
    let cancelled = false;
    resolveAppState().then((state) => {
      if (!cancelled) setAppState(state);
    });
    return () => {
      cancelled = true;
    };
  }, []);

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