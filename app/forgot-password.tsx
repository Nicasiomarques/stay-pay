/**
 * ForgotPasswordScreen
 * Step 1 of password recovery: the user enters the account email and receives a 6-digit code.
 * The API answers the same for unknown emails, so we always continue to the code screen.
 */

import { useState } from 'react';
import { Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Mail } from 'lucide-react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScreenHeader } from '@/components/ui/ScreenHeader';
import { useForgotPassword } from '@/hooks/queries';
import { haptics } from '@/utils/haptics';

const EMAIL_REGEX = /\S+@\S+\.\S+/;

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [emailError, setEmailError] = useState('');
  const forgotPassword = useForgotPassword();

  const handleSend = async () => {
    if (forgotPassword.isPending) return;
    const trimmed = email.trim();
    if (!trimmed) return setEmailError('Indique o seu email');
    if (!EMAIL_REGEX.test(trimmed)) return setEmailError('Email inválido');

    try {
      await forgotPassword.mutateAsync(trimmed);
      haptics.medium();
      router.push({ pathname: '/reset-password', params: { email: trimmed } });
    } catch {
      // Error toast comes from useForgotPassword
      haptics.error();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScreenHeader title="Recuperar palavra-passe" fallbackHref="/auth" />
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
              Esqueceu a palavra-passe?
            </Text>
            <Text className="text-base text-gray-500 mb-8">
              Indique o email da sua conta. Vamos enviar-lhe um código de 6 dígitos para definir uma
              nova palavra-passe.
            </Text>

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
              returnKeyType="send"
              onSubmitEditing={handleSend}
              error={emailError}
              editable={!forgotPassword.isPending}
              leftIcon={<Mail size={20} color="#A3A3A3" strokeWidth={2} />}
            />

            <Button
              size="lg"
              fullWidth
              onPress={handleSend}
              disabled={forgotPassword.isPending}
              loading={forgotPassword.isPending}
            >
              Enviar código
            </Button>
          </PageContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
