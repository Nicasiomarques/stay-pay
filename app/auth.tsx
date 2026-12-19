/**
 * AuthScreen
 * Tela de autenticação (login) do app StayGo
 * 
 * - Login com email e palavra-passe
 * - Link para criar conta
 * - `returnTo` param: after login, go back to the screen that asked for it
 *
 * - "Esqueceu a palavra-passe?" → /forgot-password (code by email → /reset-password)
 *
 * Social login is not offered: the backend does not support it, so no dead "em breve" buttons.
 */

import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useRouter, useLocalSearchParams, type Href } from 'expo-router';
import { PageContainer } from '@/components/layout/PageContainer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff,
} from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/queries';
import { haptics } from '@/utils/haptics';

const ONBOARDING_PREFERENCES_KEY = '@staygo:onboarding_preferences';

export default function AuthScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loginMutation = useLogin({
    onSuccess: async () => {
      haptics.medium();

      // Came from a guarded screen: return to it (it re-renders as authenticated)
      if (returnTo && returnTo.startsWith('/')) {
        if (router.canGoBack()) router.back();
        else router.replace(returnTo as Href);
        return;
      }

      // Verificar se o usuário tem preferências salvas
      try {
        const preferencesJson = await AsyncStorage.getItem(ONBOARDING_PREFERENCES_KEY);
        const hasPreferences = preferencesJson 
          ? JSON.parse(preferencesJson).completedAt !== null 
          : false;
        
        // Se tem preferências, ir para tabs; se não, ir para onboarding
        if (hasPreferences) {
          router.replace('/(tabs)');
        } else {
          router.replace('/onboarding');
        }
      } catch {
        // Em caso de erro, ir para onboarding
        router.replace('/onboarding');
      }
    },
  });

  // Validação básica de inputs
  const validateInputs = (): boolean => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Indique o seu email');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Email inválido');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Indique a sua palavra-passe');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (loginMutation.isPending || !validateInputs()) return;

    try {
      await loginMutation.mutateAsync({ email: email.trim(), password });
    } catch {
      // Real error (wrong password, network, rate limit) is shown by useLogin's toast
      haptics.error();
    }
  };

  const handleForgotPassword = () => {
    haptics.light();
    const trimmed = email.trim();
    router.push(trimmed ? { pathname: '/forgot-password', params: { email: trimmed } } : '/forgot-password');
  };

  const handleRegister = () => {
    haptics.light();
    router.push('/register');
  };

  const isLoading = loginMutation.isPending;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Form column: readable width on tablet/desktop (was full window width) */}
        <PageContainer width="form" gutter={24} style={{ flexGrow: 1, paddingTop: 48, paddingBottom: 32 }}>
          {/* Header */}
          <View className="items-center mb-10">
            {/* Logo/Brand */}
            <View className="mb-6" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <View className="w-20 h-20 bg-primary rounded-2xl items-center justify-center mb-4">
                <Text className="text-4xl font-bold text-white">S</Text>
              </View>
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2" accessibilityRole="header">
              Bem-vindo de volta
            </Text>
            <Text className="text-base text-gray-500 text-center">
              Inicie sessão para continuar
            </Text>
          </View>

          {/* Formulário de Login */}
          <View className="w-full mb-8">
            {/* Email Input */}
            <Input
              label="Email"
              placeholder="seu@email.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (emailError) setEmailError('');
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              error={emailError}
              leftIcon={
                <Mail size={20} color="#A3A3A3" strokeWidth={2} />
              }
            />

            {/* Password Input */}
            <Input
              label="Palavra-passe"
              placeholder="••••••••"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              secureTextEntry={!showPassword}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
              error={passwordError}
              leftIcon={
                <Lock size={20} color="#A3A3A3" strokeWidth={2} />
              }
              rightIcon={
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="w-11 h-11 items-center justify-center -mr-3"
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#A3A3A3" strokeWidth={2} />
                  ) : (
                    <Eye size={20} color="#A3A3A3" strokeWidth={2} />
                  )}
                </TouchableOpacity>
              }
            />

            <TouchableOpacity
              onPress={handleForgotPassword}
              className="self-end min-h-[44px] justify-center -mt-2 mb-4"
              accessibilityRole="link"
              hitSlop={8}
            >
              <Text className="text-sm font-semibold text-primary">Esqueceu a palavra-passe?</Text>
            </TouchableOpacity>

            {/* Botão de Login */}
            <Button
              size="lg"
              fullWidth
              onPress={handleLogin}
              disabled={isLoading}
              loading={isLoading}
            >
              Entrar
            </Button>
          </View>

          {/* Link para Registro */}
          <View className="flex-row justify-center">
            <Text className="text-sm text-gray-500">
              Não tem conta?{' '}
            </Text>
            <TouchableOpacity
              onPress={handleRegister}
              accessibilityRole="link"
              hitSlop={12}
            >
              <Text className="text-sm font-semibold text-primary">
                Criar conta
              </Text>
            </TouchableOpacity>
          </View>
        </PageContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}