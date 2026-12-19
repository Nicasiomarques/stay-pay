/**
 * RegisterScreen
 * Tela de registro de nova conta do app StayGo
 * 
 * Funcionalidades:
 * - Registo com nome, email e palavra-passe
 * - Confirmação de senha
 * - Termos e condições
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
import { useRouter } from 'expo-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { 
  Mail, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ArrowLeft,
  Check,
} from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRegister } from '@/hooks/queries';
import { haptics } from '@/utils/haptics';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    terms?: string;
  }>({});

  const registerMutation = useRegister({
    onSuccess: () => {
      haptics.medium();
      router.replace('/onboarding');
    },
  });

  const validateInputs = (): boolean => {
    const newErrors: typeof errors = {};
    
    if (!name.trim()) {
      newErrors.name = 'Indique o seu nome';
    }

    if (!email.trim()) {
      newErrors.email = 'Indique o seu email';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Indique uma palavra-passe';
    } else if (password.length < 8) {
      newErrors.password = 'A palavra-passe deve ter pelo menos 8 caracteres';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'As palavras-passe não coincidem';
    }

    if (!acceptTerms) {
      newErrors.terms = 'Tem de aceitar os Termos de Serviço para continuar';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (registerMutation.isPending || !validateInputs()) return;

    try {
      await registerMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        password,
      });
    } catch {
      // Real error (email already used, network, validation) is shown by useRegister's toast
      haptics.error();
    }
  };

  const handleLogin = () => {
    haptics.light();
    if (router.canGoBack()) router.back();
    else router.replace('/auth');
  };

  const isLoading = registerMutation.isPending;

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
        <PageContainer width="form" gutter={24} style={{ flexGrow: 1, paddingTop: 32, paddingBottom: 32 }}>
          {/* Header com botão de voltar */}
          <TouchableOpacity
            onPress={handleLogin}
            className="flex-row items-center self-start min-h-[44px] mb-4 pr-3"
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <ArrowLeft size={24} color="#171717" strokeWidth={2} />
            <Text className="ml-2 text-base font-medium text-gray-900">
              Voltar
            </Text>
          </TouchableOpacity>

          {/* Título */}
          <View className="mb-8">
            <Text className="text-2xl font-bold text-gray-900 mb-2" accessibilityRole="header">
              Criar conta
            </Text>
            <Text className="text-base text-gray-500">
              Preencha os seus dados para criar a conta
            </Text>
          </View>

          {/* Formulário de Registro */}
          <View className="w-full mb-6">
            {/* Nome Input */}
            <Input
              label="Nome completo"
              placeholder="O seu nome"
              autoComplete="name"
              textContentType="name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors(prev => ({ ...prev, name: undefined }));
              }}
              autoCapitalize="words"
              error={errors.name}
              leftIcon={
                <User size={20} color="#A3A3A3" strokeWidth={2} />
              }
            />

            {/* Email Input */}
            <Input
              label="Email"
              placeholder="seu@email.com"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (errors.email) setErrors(prev => ({ ...prev, email: undefined }));
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              error={errors.email}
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
                if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
              }}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              error={errors.password}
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

            {/* Confirm Password Input */}
            <Input
              label="Confirmar palavra-passe"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: undefined }));
              }}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              onSubmitEditing={handleRegister}
              error={errors.confirmPassword}
              leftIcon={
                <Lock size={20} color="#A3A3A3" strokeWidth={2} />
              }
            />

            {/* Termos e Condições */}
            <TouchableOpacity 
              onPress={() => {
                setAcceptTerms(!acceptTerms);
                if (errors.terms) setErrors(prev => ({ ...prev, terms: undefined }));
              }}
              className="flex-row items-center min-h-[44px] mb-4"
              accessibilityRole="checkbox"
              accessibilityState={{ checked: acceptTerms }}
            >
              <View className={`
                w-5 h-5 rounded-md border-2 items-center justify-center mr-3
                ${acceptTerms ? 'bg-primary border-primary' : 'border-gray-300'}
              `}>
                {acceptTerms && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              </View>
              <Text className="flex-1 text-sm text-gray-600">
                Aceito os{' '}
                <Text className="text-primary font-semibold">Termos de Serviço</Text>
                {' '}e{' '}
                <Text className="text-primary font-semibold">Política de Privacidade</Text>
              </Text>
            </TouchableOpacity>
            {errors.terms && (
              <Text className="text-xs text-red-600 mb-2" accessibilityRole="alert">{errors.terms}</Text>
            )}

            {/* Botão de Registro */}
            <Button
              size="lg"
              fullWidth
              onPress={handleRegister}
              disabled={isLoading}
              loading={isLoading}
            >
              Criar conta
            </Button>
          </View>

          {/* Link para Login */}
          <View className="flex-row justify-center">
            <Text className="text-sm text-gray-500">
              Já tem conta?{' '}
            </Text>
            <TouchableOpacity onPress={handleLogin} accessibilityRole="link" hitSlop={12}>
              <Text className="text-sm font-semibold text-primary">
                Iniciar sessão
              </Text>
            </TouchableOpacity>
          </View>
        </PageContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}