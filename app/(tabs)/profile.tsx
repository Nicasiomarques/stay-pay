import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  User,
  Settings,
  Bell,
  CreditCard,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import { useUserProfile, useUploadAvatar, useLogout } from '@/hooks/queries';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';
import { ImagePicker, AuthPrompt, useAuthCheck } from '@/components/ui';
import { haptics } from '@/utils/haptics';
import { shadows } from '@/utils/shadows';
import { FileInfo, createFormDataFromFileInfo } from '@/utils/file';
import { useState } from 'react';

const MENU_SECTIONS = [
  {
    title: 'Conta',
    items: [
      { icon: User, label: 'Informações Pessoais', route: '/profile/personal' },
      { icon: CreditCard, label: 'Métodos de Pagamento', route: '/profile/payments' },
      { icon: Bell, label: 'Notificações', route: '/profile/notifications' },
    ],
  },
  {
    title: 'Suporte',
    items: [
      { icon: HelpCircle, label: 'Central de Ajuda', route: '/help' },
      { icon: Shield, label: 'Privacidade e Segurança', route: '/privacy' },
      { icon: Settings, label: 'Configurações', route: '/settings' },
    ],
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const { data: profile, isLoading } = useUserProfile({ enabled: isAuthenticated === true });
  const uploadAvatarMutation = useUploadAvatar();
  const logoutMutation = useLogout();
  const { clearRecentlyViewed } = useRecentlyViewed();
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color="#0E64D2" />
          <Text className="mt-4 text-base text-gray-500">
            Carregando...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show auth prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <AuthPrompt
        icon="profile"
        onSecondaryAction={() => router.push('/')}
      />
    );
  }

  const handleMenuPress = (route: string) => {
    haptics.light();
    // Navigation will be implemented
    console.log('Navigate to:', route);
  };

  const handleImageSelected = (uri: string, file: FileInfo) => {
    // Show preview immediately (optimistic update)
    setPreviewAvatar(uri);
    
    // Create FormData and upload
    const formData = createFormDataFromFileInfo(file);
    uploadAvatarMutation.mutate(formData, {
      onError: () => {
        // Revert preview on error
        setPreviewAvatar(null);
      }
    });
  };

  const handleImageRemoved = () => {
    setPreviewAvatar(null);
    // Optionally: call API to remove avatar
  };

  const handleLogout = () => {
    haptics.medium();
    Alert.alert(
      'Sair',
      'Tem certeza que deseja encerrar a sessão?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            // Clear recently viewed hotels
            await clearRecentlyViewed();
            // Perform logout
            logoutMutation.mutate(undefined, {
              onSuccess: () => {
                router.replace('/');
              },
            });
          },
        },
      ],
      { cancelable: true }
    );
  };

  // Default avatar URL
  const defaultAvatar = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200';

  return (
    <SafeAreaView className="flex-1 bg-gray-100" edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <Animatable.View animation="fadeIn" duration={400} className="px-5 py-4 bg-white">
          <Text className="text-2xl font-bold text-gray-900">Perfil</Text>
        </Animatable.View>

        {/* Profile Card */}
        <Animatable.View
          animation="fadeInUp"
          delay={100}
          duration={500}
          className="bg-white mx-5 mt-4 rounded-2xl p-6 items-center"
          style={shadows.elevation2}
        >
          {isLoading ? (
            <View className="py-8">
              <ActivityIndicator size="large" color="#0E64D2" />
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
                  allowRemove={true}
                  isLoading={uploadAvatarMutation.isPending}
                  onImageRemoved={handleImageRemoved}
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
                {profile?.email || 'email@exemplo.com'}
              </Text>

              <View className="flex-row items-center w-full pt-4 border-t border-gray-100">
                <Animatable.View animation="fadeIn" delay={200} className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.bookings ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Reservas</Text>
                </Animatable.View>
                <View className="w-px h-8 bg-gray-200" />
                <Animatable.View animation="fadeIn" delay={300} className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.reviews ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Avaliações</Text>
                </Animatable.View>
                <View className="w-px h-8 bg-gray-200" />
                <Animatable.View animation="fadeIn" delay={400} className="flex-1 items-center">
                  <Text className="text-xl font-bold text-gray-900 mb-1">
                    {profile?.statistics?.favorites ?? 0}
                  </Text>
                  <Text className="text-xs text-gray-500">Favoritos</Text>
                </Animatable.View>
              </View>
            </>
          )}
        </Animatable.View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section, sectionIndex) => (
          <Animatable.View
            key={sectionIndex}
            animation="fadeInUp"
            delay={200 + sectionIndex * 150}
            duration={500}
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
                  <Animatable.View
                    key={itemIndex}
                    animation="fadeIn"
                    delay={300 + sectionIndex * 150 + itemIndex * 50}
                  >
                    <TouchableOpacity
                      className={`flex-row items-center justify-between py-4 px-4 ${
                        !isLast ? 'border-b border-gray-100' : ''
                      }`}
                      onPress={() => handleMenuPress(item.route)}
                      activeOpacity={0.7}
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
                  </Animatable.View>
                );
              })}
            </View>
          </Animatable.View>
        ))}

        {/* Logout Button */}
        <Animatable.View animation="fadeInUp" delay={600} duration={500}>
          <TouchableOpacity
            className="flex-row items-center justify-center gap-2 mx-5 mt-8 py-4 bg-white rounded-xl border border-error/20"
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <LogOut size={20} color="#EF4444" strokeWidth={2} />
            <Text className="text-base font-semibold text-error">Sair</Text>
          </TouchableOpacity>
        </Animatable.View>

        {/* Version */}
        <Animatable.Text animation="fadeIn" delay={700} className="text-center text-xs text-gray-400 mt-6">
          Versão 1.0.0
        </Animatable.Text>
      </ScrollView>
    </SafeAreaView>
  );
}
