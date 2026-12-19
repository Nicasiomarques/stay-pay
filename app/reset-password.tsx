/**
 * ResetPasswordScreen
 * Step 2 of password recovery: 6-digit code from the email + new password.
 * Wrong/expired code → 400/401 (max 5 attempts per code); the user can resend after 60 s.
 */

import { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { KeyRound, Lock } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { PasswordStrengthHint, PasswordVisibilityToggle } from '@/components/auth';
import { useForgotPassword, useResetPassword } from '@/hooks/queries';
import { useCooldown } from '@/hooks/useCooldown';
import { haptics } from '@/utils/haptics';
import { PASSWORD_MIN_LENGTH } from '@/utils/passwordStrength';

const CODE_LENGTH = 6;
const RESEND_COOLDOWN_SECONDS = 60;

type FieldErrors = { code?: string; password?: string; confirm?: string };

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email = '' } = useLocalSearchParams<{ email?: string }>();
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  // The code was just sent by the previous screen: resend is available after the cooldown
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, true);
  const resend = useForgotPassword();
  const resetPassword = useResetPassword();

  const goToLogin = () => {
    if (router.canDismiss()) router.dismissTo('/auth');
    else router.replace('/auth');
  };

  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const next: FieldErrors = {};
    if (code.length !== CODE_LENGTH) next.code = `Indique o código de ${CODE_LENGTH} dígitos`;
    if (password.length < PASSWORD_MIN_LENGTH) {
      next.password = `A palavra-passe deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres`;
    }
    if (password !== confirm) next.confirm = 'As palavras-passe não coincidem';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (resetPassword.isPending || !validate()) return;
    try {
      await resetPassword.mutateAsync({ email, code, newPassword: password });
      haptics.medium();
      goToLogin();
    } catch {
      // Error toast (wrong/expired code, network…) comes from useResetPassword
      haptics.error();
    }
  };

  const handleResend = async () => {
    if (cooldown.isActive || resend.isPending || !email) return;
    try {
      await resend.mutateAsync(email);
      setCode('');
      cooldown.start();
    } catch {
      haptics.error();
    }
  };

  if (!email) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <ScreenHeader title="Nova palavra-passe" fallbackHref="/auth" />
        <View className="flex-1 items-center justify-center px-6 gap-4">
          <Text className="text-base text-gray-600 text-center">
            Peça primeiro um código de recuperação com o email da sua conta.
          </Text>
          <Button onPress={() => router.replace('/forgot-password')}>Pedir código</Button>
        </View>
      </SafeAreaView>
    );
  }

  const resendLabel = cooldown.isActive
    ? `Reenviar código em ${cooldown.remaining} s`
    : resend.isPending
      ? 'A enviar…'
      : 'Reenviar código';

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScreenHeader title="Nova palavra-passe" fallbackHref="/forgot-password" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Form column: readable width on tablet/desktop (was full window width) */}
          <PageContainer width="form" gutter={24} style={{ flexGrow: 1, paddingTop: 32, paddingBottom: 32 }}>
            <Text className="text-2xl font-bold text-gray-900 mb-2" accessibilityRole="header">
              Introduza o código
            </Text>
            <Text className="text-base text-gray-500 mb-8">
              Se existir uma conta com <Text className="font-semibold text-gray-900">{email}</Text>,
              enviámos um código de {CODE_LENGTH} dígitos. Verifique também a pasta de spam.
            </Text>

            <Input
              label="Código"
              placeholder="000000"
              value={code}
              onChangeText={(text) => {
                setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH));
                clearError('code');
              }}
              keyboardType="number-pad"
              maxLength={CODE_LENGTH}
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              error={errors.code}
              leftIcon={<KeyRound size={20} color="#A3A3A3" strokeWidth={2} />}
            />

            <TouchableOpacity
              onPress={handleResend}
              disabled={cooldown.isActive || resend.isPending}
              className="self-start min-h-[44px] justify-center -mt-2 mb-4"
              accessibilityRole="button"
              accessibilityState={{ disabled: cooldown.isActive || resend.isPending }}
            >
              <Text
                className={`text-sm font-semibold ${
                  cooldown.isActive || resend.isPending ? 'text-gray-400' : 'text-primary'
                }`}
              >
                {resendLabel}
              </Text>
            </TouchableOpacity>

            <Input
              label="Nova palavra-passe"
              placeholder="••••••••"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError('password');
              }}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              error={errors.password}
              leftIcon={<Lock size={20} color="#A3A3A3" strokeWidth={2} />}
              rightIcon={
                <PasswordVisibilityToggle
                  visible={showPassword}
                  onToggle={() => setShowPassword((value) => !value)}
                />
              }
            />
            {!errors.password && <PasswordStrengthHint password={password} />}

            <Input
              label="Confirmar palavra-passe"
              placeholder="••••••••"
              value={confirm}
              onChangeText={(text) => {
                setConfirm(text);
                clearError('confirm');
              }}
              secureTextEntry={!showPassword}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="go"
              onSubmitEditing={handleSubmit}
              error={errors.confirm}
              leftIcon={<Lock size={20} color="#A3A3A3" strokeWidth={2} />}
            />

            <Button
              size="lg"
              fullWidth
              onPress={handleSubmit}
              disabled={resetPassword.isPending}
              loading={resetPassword.isPending}
            >
              Alterar palavra-passe
            </Button>
          </PageContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
