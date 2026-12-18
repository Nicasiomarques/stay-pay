import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CalendarCheck, Heart, LogOut, ChevronRight, UserPen } from 'lucide-react-native';
import { useUserProfile, useUploadAvatar, useLogout } from '@/hooks/queries';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { ImagePicker, AuthPrompt, ConfirmDialog, useAuthCheck } from '@/components/ui';
import { haptics } from '@/utils/haptics';
import { shadows } from '@/utils/shadows';
import { imageUriToBase64DataUrl } from '@/utils/file';
import { showToast, getApiErrorMessage } from '@/utils';
import { useState } from 'react';
import { PageContainer, TabPageHeader } from '@/components/layout';

// Only entries that lead somewhere real. Help, privacy and settings screens don't exist yet; notifications and saved payment methods have no backend
// (cards are paid on the provider checkout), so they are not listed.
const MENU_SECTIONS = [
  {
    title: 'Conta',
    items: [
      { icon: UserPen, label: 'Dados pessoais', route: '/profile-edit' },
      { icon: CalendarCheck, label: 'Minhas Reservas', route: '/(tabs)/bookings' },
      { icon: Heart, label: 'Favoritos', route: '/(tabs)/favorites' },
    ],
  },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const {
    data: profile,
    isLoading,
    error: profileError,
    refetch: refetchProfile,
  } = useUserProfile({ enabled: isAuthenticated === true });
  const uploadAvatarMutation = useUploadAvatar();
  const logoutMutation = useLogout();
  const { clearRecentlyViewed } = useRecentlyViewed();
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#0E64D2" />
          <Text className="mt-4 text-base text-gray-500">A carregar...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show auth prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <AuthPrompt
        icon="profile"
        onSecondaryAction={() => router.push('/(tabs)')}
      />
    );
  }

  const handleMenuPress = (route: (typeof MENU_SECTIONS)[number]['items'][number]['route']) => {
    haptics.light();
    router.push(route);
  };

  const handleImageSelected = async (uri: string) => {
    // Show preview immediately (optimistic update)
    setPreviewAvatar(uri);
    try {
      const dataUrl = await imageUriToBase64DataUrl(uri);
      uploadAvatarMutation.mutate(dataUrl, {
        onError: () => setPreviewAvatar(null),
      });
    } catch {
      setPreviewAvatar(null);
      showToast.error('Não foi possível processar a imagem');
    }
  };

  const handleLogout = () => {
    haptics.medium();
    setConfirmLogout(true);
  };

  const performLogout = async () => {
    await clearRecentlyViewed();
    logoutMutation.mutate(undefined, {
      onSuccess: () => router.replace('/'),
      onSettled: () => setConfirmLogout(false),
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <TabPageHeader title="Perfil" />

        {/* Readable column on wide screens; full width on phones as before */}
        <PageContainer width="reading">
        {/* Profile Card */}
        <View
          className="bg-white mx-5 mt-4 rounded-2xl p-6 items-center"
          style={shadows.elevation2}
        >
          {isLoading ? (
            <View className="py-8">
              <ActivityIndicator size="large" color="#0E64D2" />
            </View>
          ) : profileError && !profile ? (
            <View className="py-6 items-center gap-3">
              <Text className="text-base font-semibold text-gray-900">
                Não foi possível carregar o perfil
              </Text>
              <Text className="text-sm text-gray-500 text-center">
                {getApiErrorMessage(profileError, 'Tente novamente dentro de instantes.')}
              </Text>
              <TouchableOpacity onPress={() => refetchProfile()} accessibilityRole="button">
                <Text className="text-base font-semibold text-primary">Tentar novamente</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View className="mb-4 items-center">
                <ImagePicker
                  onImageSelected={handleImageSelected}
                  currentImage={previewAvatar || profile?.avatar || undefined}
                  placeholder="Selecionar foto"
                  allowCamera={true}
                  allowGallery={true}
                  allowRemove={false}
                  isLoading={uploadAvatarMutation.isPending}
                  size={100}
                  aspect={[1, 1]}
                  compress={true}
                  maxWidth={400}
                  maxHeight={400}
                  quality={0.8}
                />
              </View>

              <Text className="text-xl font-semibold text-gray-900 mb-1">
                {profile?.name || 'Utilizador'}
              </Text>
              <Text className="text-sm text-gray-500 mb-5">
                {profile?.email}
              </Text>

              <View className="flex-row items-center w-full pt-4 border-t border-gray-100">
                <View className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.bookings ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Reservas</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.reviews ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Avaliações</Text>
                </View>
                <View className="w-px h-8 bg-gray-200" />
                <View className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.favorites ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Favoritos</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section, sectionIndex) => (
          <View
            key={sectionIndex}
            className="mt-6 px-5"
          >
            <Text className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">
              {section.title}
            </Text>
            <View className="bg-white rounded-2xl overflow-hidden">
              {section.items.map((item, itemIndex) => {
                const IconComponent = item.icon;
                const isLast = itemIndex === section.items.length - 1;

                return (
                  <View key={itemIndex}>
                    <TouchableOpacity
                      className={`flex-row items-center justify-between py-4 px-4 ${
                        !isLast ? 'border-b border-gray-100' : ''
                      }`}
                      onPress={() => handleMenuPress(item.route)}
                      activeOpacity={0.7}
                      accessibilityRole="button"
                      accessibilityLabel={item.label}
                    >
                      <View className="flex-row items-center gap-3">
                        <View className="w-9 h-9 rounded-lg bg-secondary/10 items-center justify-center relative">
                          <IconComponent size={20} color="#10B981" strokeWidth={2} />
                        </View>
                        <Text className="text-base text-gray-900 font-medium">
                          {item.label}
                        </Text>
                      </View>
                      <ChevronRight size={20} color="#A3A3A3" strokeWidth={2} />
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        {/* Logout Button */}
        <View>
          <TouchableOpacity
            className="flex-row items-center justify-center gap-2 mx-5 mt-8 py-4 bg-white rounded-xl border border-error/20"
            onPress={handleLogout}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Terminar sessão"
          >
            <LogOut size={20} color="#EF4444" strokeWidth={2} />
            <Text className="text-base font-semibold text-red-600">Sair</Text>
          </TouchableOpacity>
        </View>

        {/* Version */}
        <Text className="text-center text-xs text-gray-500 mt-6">
          Versão 1.0.0
        </Text>
        </PageContainer>
      </ScrollView>

      <ConfirmDialog
        visible={confirmLogout}
        title="Terminar sessão"
        message="Tem a certeza de que pretende sair da sua conta?"
        confirmLabel="Sair"
        destructive
        loading={logoutMutation.isPending}
        onConfirm={performLogout}
        onCancel={() => setConfirmLogout(false)}
      />
    </SafeAreaView>
  );
}
