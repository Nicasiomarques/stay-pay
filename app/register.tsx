/**
 * RegisterScreen
 * Tela de registro de nova conta do app StayGo
 * 
 * Funcionalidades:
 * - Registro com nome, email e senha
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
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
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
      newErrors.name = 'Nome é obrigatório';
    }

    if (!email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter pelo menos 6 caracteres';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'As senhas não conferem';
    }

    if (!acceptTerms) {
      newErrors.terms = 'Você deve aceitar os termos de serviço';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateInputs()) return;

    try {
      await registerMutation.mutateAsync({
        name,
        email,
        password,
        phone: '+244', // Phone temporário - será solicitado no onboarding
      });
    } catch (error) {
      // Se o registro real falhar, fazer mock para desenvolvimento
      if (__DEV__) {
        console.log('Mock register - desenvolvimento local');
        haptics.medium();
        router.replace('/onboarding');
      }
    }
  };

  const handleLogin = () => {
    haptics.light();
    router.back();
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
        <View className="flex-1 px-6 pt-8 pb-8">
          {/* Header com botão de voltar */}
          <TouchableOpacity 
            onPress={handleLogin}
            className="flex-row items-center mb-6"
          >
            <ArrowLeft size={24} color="#171717" strokeWidth={2} />
            <Text className="ml-2 text-base font-medium text-gray-900">
              Voltar
            </Text>
          </TouchableOpacity>

          {/* Título */}
          <View className="mb-8">
            <Text className="text-2xl font-bold text-gray-900 mb-2">
              Criar conta
            </Text>
            <Text className="text-base text-gray-500">
              Preencha os dados para se cadastrar
            </Text>
          </View>

          {/* Formulário de Registro */}
          <View className="w-full mb-6">
            {/* Nome Input */}
            <Input
              label="Nome Completo"
              placeholder="Seu nome"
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
              error={errors.email}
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
                if (errors.password) setErrors(prev => ({ ...prev, password: undefined }));
              }}
              secureTextEntry={!showPassword}
              error={errors.password}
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

            {/* Confirm Password Input */}
            <Input
              label="Confirmar Senha"
              placeholder="••••••••"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (errors.confirmPassword) setErrors(prev => ({ ...prev, confirmPassword: undefined }));
              }}
              secureTextEntry={!showPassword}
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
              className="flex-row items-center mb-4"
            >
              <View className={`
                w-5 h-5 rounded-md border-2 items-center justify-center mr-3
                ${acceptTerms ? 'bg-primary border-primary' : 'border-gray-300'}
              `}>
                {acceptTerms && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
              </View>
              <Text className="flex-1 text-sm text-gray-600">
                Eu aceito os{' '}
                <Text className="text-primary font-semibold">Termos de Serviço</Text>
                {' '}e{' '}
                <Text className="text-primary font-semibold">Política de Privacidade</Text>
              </Text>
            </TouchableOpacity>
            {errors.terms && (
              <Text className="text-xs text-error mb-2">{errors.terms}</Text>
            )}

            {/* Botão de Registro */}
            <Button
              size="lg"
              fullWidth
              onPress={handleRegister}
              disabled={isLoading}
              loading={isLoading}
            >
              {isLoading ? 'Criando conta...' : 'Criar conta'}
            </Button>
          </View>

          {/* Divider */}
          <View className="flex-row items-center mb-6 gap-3">
            <View className="flex-1 h-px bg-gray-200" />
            <Text className="text-[13px] font-medium text-gray-500">ou</Text>
            <View className="flex-1 h-px bg-gray-200" />
          </View>

          {/* Link para Login */}
          <View className="flex-row justify-center">
            <Text className="text-sm text-gray-500">
              Já tem conta?{' '}
            </Text>
            <TouchableOpacity onPress={handleLogin}>
              <Text className="text-sm font-semibold text-primary">
                Entre
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}