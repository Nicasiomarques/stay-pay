/**
 * ProfileEditScreen
 * Edit personal info (name, phone). Email is shown read-only.
 * PATCH /users/profile via useUpdateProfile (toast feedback lives in the hook).
 */

import { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Mail, User } from 'lucide-react-native';
import { Button, Input, PhoneInput, ScreenHeader, AuthPrompt, useAuthCheck } from '@/components/ui';
import { useUserProfile, useUpdateProfile } from '@/hooks/queries';
import { getApiErrorMessage, normalizeAngolanPhone } from '@/utils';
import { colors } from '@theme';

/** Profile phone ("+2449XXXXXXXX" or raw) → the 9 national digits PhoneInput holds */
const toNationalDigits = (phone?: string | null) => normalizeAngolanPhone(phone ?? '')?.slice(4) ?? '';

export default function ProfileEditScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const { data: profile, isLoading, error, refetch, isRefetching } = useUserProfile({
    enabled: isAuthenticated === true,
  });
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});

  // Fill the form whenever a (new) profile arrives — adjusted during render, not in an effect
  const [syncedProfile, setSyncedProfile] = useState<typeof profile>(undefined);
  if (profile && profile !== syncedProfile) {
    setSyncedProfile(profile);
    setName(profile.name ?? '');
    setPhone(toNationalDigits(profile.phone));
  }

  if (isAuthenticated === false) {
    return <AuthPrompt icon="profile" />;
  }

  if (isAuthenticated === null || isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScreenHeader title="Dados pessoais" fallbackHref="/(tabs)/profile" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !profile) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <ScreenHeader title="Dados pessoais" fallbackHref="/(tabs)/profile" />
        <View className="flex-1 items-center justify-center p-6 gap-3">
          <Text className="text-lg font-semibold text-gray-900">Não foi possível carregar o perfil</Text>
          <Text className="text-sm text-gray-500 text-center mb-2">
            {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
          </Text>
          <Button onPress={() => refetch()} loading={isRefetching}>
            Tentar novamente
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const trimmedName = name.trim();
  const originalPhone = toNationalDigits(profile.phone);
  const isDirty = trimmedName !== (profile.name ?? '').trim() || phone !== originalPhone;

  const validate = () => {
    const next: typeof errors = {};
    if (trimmedName.length < 2) next.name = 'Indique o seu nome (mínimo 2 caracteres)';
    else if (trimmedName.length > 100) next.name = 'O nome pode ter no máximo 100 caracteres';
    if (phone && !normalizeAngolanPhone(phone)) next.phone = 'Número inválido: 9 dígitos, a começar por 9';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (updateProfile.isPending || !validate()) return;
    const normalizedPhone = phone ? normalizeAngolanPhone(phone) : null;
    updateProfile.mutate(
      {
        name: trimmedName,
        ...(phone !== originalPhone && normalizedPhone ? { phone: normalizedPhone } : {}),
      },
      {
        onSuccess: () => {
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)/profile');
        },
      }
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScreenHeader title="Dados pessoais" fallbackHref="/(tabs)/profile" />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerClassName="p-6" keyboardShouldPersistTaps="handled">
          <Input
            label="Nome completo"
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            maxLength={100}
            error={errors.name}
            editable={!updateProfile.isPending}
            leftIcon={<User size={20} color={colors.gray500} />}
          />

          <PhoneInput
            value={phone}
            onChangeText={(digits) => {
              setPhone(digits);
              if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            error={errors.phone}
            editable={!updateProfile.isPending}
            onSubmitEditing={handleSave}
          />

          <Input
            label="Email"
            value={profile.email}
            editable={false}
            selectTextOnFocus={false}
            accessibilityHint="O email não pode ser alterado"
            leftIcon={<Mail size={20} color={colors.gray500} />}
            containerStyle={{ marginBottom: 4 }}
          />
          <Text className="text-xs text-gray-500 ml-1">O email da conta não pode ser alterado.</Text>
        </ScrollView>

        <View className="p-6 bg-white border-t border-gray-200">
          <Button
            size="lg"
            fullWidth
            onPress={handleSave}
            disabled={!isDirty}
            loading={updateProfile.isPending}
          >
            Guardar alterações
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
