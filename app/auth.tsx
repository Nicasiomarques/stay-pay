/**
 * AuthScreen
 * Tela de autenticação (login) do app StayGo
 * 
 * Funcionalidades:
 * - Login com email e senha
 * - Opções de login social (Google, Apple)
 * - Link para recuperação de senha
 * - Link para registro de nova conta
 */

import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Apple, 
  Chrome,
  ArrowLeft,
} from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLogin } from '@/hooks/queries';
import { haptics } from '@/utils/haptics';

const ONBOARDING_PREFERENCES_KEY = '@staygo:onboarding_preferences';

export default function AuthScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const loginMutation = useLogin({
    onSuccess: async () => {
      haptics.medium();
      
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
      } catch (error) {
        // Em caso de erro, ir para onboarding
        router.replace('/onboarding');
      }
    },
    onError: () => {
      // Error handled by hook
    },
  });

  // Validação básica de inputs
  const validateInputs = (): boolean => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');

    if (!email.trim()) {
      setEmailError('Email é obrigatório');
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError('Email inválido');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Senha é obrigatória');
      isValid = false;
    } else if (password.length < 6) {
      setPasswordError('Senha deve ter pelo menos 6 caracteres');
      isValid = false;
    }

    return isValid;
  };

  const handleLogin = async () => {
    if (!validateInputs()) return;

    // Mock login - aceita qualquer email/senha válido para teste
    // Na produção, isso chamaria o backend real
    try {
      await loginMutation.mutateAsync({ 
        email, 
        password 
      });
    } catch (error) {
      // Se o login real falhar, fazer mock para desenvolvimento
      if (__DEV__) {
        console.log('Mock login - desenvolvimento local');
        haptics.medium();
        
        // Verificar preferências no modo mock também
        try {
          const preferencesJson = await AsyncStorage.getItem(ONBOARDING_PREFERENCES_KEY);
          const hasPreferences = preferencesJson 
            ? JSON.parse(preferencesJson).completedAt !== null 
            : false;
          
          if (hasPreferences) {
            router.replace('/(tabs)');
          } else {
            router.replace('/onboarding');
          }
        } catch (err) {
          router.replace('/onboarding');
        }
      }
    }
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    haptics.light();
    Alert.alert(
      'Em breve',
      `Login com ${provider === 'google' ? 'Google' : 'Apple'} estará disponível em breve.`,
      [{ text: 'OK' }]
    );
  };

  const handleForgotPassword = () => {
    haptics.light();
    Alert.alert(
      'Recuperação de Senha',
      'Funcionalidade de recuperação de senha estará disponível em breve.',
      [{ text: 'OK' }]
    );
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
        <View className="flex-1 px-6 pt-12 pb-8">
          {/* Header */}
          <View className="items-center mb-10">
            {/* Logo/Brand */}
            <View className="mb-6">
              <View className="w-20 h-20 bg-primary rounded-2xl items-center justify-center mb-4">
                <Text className="text-4xl font-bold text-white">S</Text>
              </View>
            </View>
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              Bem-vindo de volta
            </Text>
            <Text className="text-base text-gray-500 text-center">
              Entre na sua conta para continuar
            </Text>
          </View>

          {/* Formulário de Login */}
          <View className="w-full mb-6">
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
              error={emailError}
              leftIcon={
                <Mail size={20} color="#A3A3A3" strokeWidth={2} />
              }
            />

            {/* Password Input */}
            <Input
              label="Senha"
              placeholder="••••••••"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError('');
              }}
              secureTextEntry={!showPassword}
              error={passwordError}
              leftIcon={
                <Lock size={20} color="#A3A3A3" strokeWidth={2} />
              }
              rightIcon={
                <TouchableOpacity 
                  onPress={() => setShowPassword(!showPassword)}
                  className="p-1"
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#A3A3A3" strokeWidth={2} />
                  ) : (
                    <Eye size={20} color="#A3A3A3" strokeWidth={2} />
                  )}
                </TouchableOpacity>
              }
            />

            {/* Esqueceu a senha */}
            <TouchableOpacity 
              onPress={handleForgotPassword}
              className="self-end mb-6"
            >
              <Text className="text-sm font-medium text-primary">
                Esqueceu a senha?
              </Text>
            </TouchableOpacity>

            {/* Botão de Login */}
            <Button
              size="lg"
              fullWidth
              onPress={handleLogin}
              disabled={isLoading}
              loading={isLoading}
            >
              {isLoading ? 'Entrando...' : 'Entrar'}
            </Button>
          </View>

          {/* Divider */}
          <View className="flex-row items-center mb-6 gap-3">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="text-[13px] font-medium text-gray-500">ou continue com</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          {/* Social Login */}
          <View className="flex-row justify-center gap-4 mb-8">
            <TouchableOpacity
              onPress={() => handleSocialLogin('google')}
              className="w-14 h-14 rounded-lg bg-white border-[1.5px] border-gray-200 items-center justify-center"
              activeOpacity={0.7}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Chrome size={20} color="#171717" strokeWidth={2} />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => handleSocialLogin('apple')}
              className="w-14 h-14 rounded-lg bg-white border-[1.5px] border-gray-200 items-center justify-center"
              activeOpacity={0.7}
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <Apple size={20} color="#171717" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Link para Registro */}
          <View className="flex-row justify-center">
            <Text className="text-sm text-gray-500">
              Não tem conta?{' '}
            </Text>
            <TouchableOpacity onPress={handleRegister}>
              <Text className="text-sm font-semibold text-primary">
                Cadastre-se
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}