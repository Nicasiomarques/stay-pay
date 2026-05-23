/**
 * Example: Profile Screen with Avatar Upload
 * 
 * This file demonstrates how to use the ImagePicker and upload functionality
 * in the Profile screen.
 */

import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LogOut, ChevronRight, User, Settings, Bell } from 'lucide-react-native';
import * as Animatable from 'react-native-animatable';

// Components
import { ImagePicker } from '@/components/ui';

// Hooks
import { useUserProfile, useUploadAvatar, useLogout } from '@/hooks/queries';

// Utils
import { haptics } from '@/utils/haptics';
import { showToast } from '@/utils/toast';
import { createFormDataFromFileInfo, FileInfo } from '@/utils/file';

// Styles
import { shadows } from '@/utils/shadows';

// Default avatar
const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200';

/**
 * Profile Screen Component
 * 
 * Demonstrates:
 * - ImagePicker integration for avatar upload
 * - Optimistic update (preview before upload)
 * - Loading states
 * - Error handling with revert
 */
export default function ProfileScreenExample() {
  const router = useRouter();
  
  // Data fetching
  const { data: profile, isLoading: isProfileLoading } = useUserProfile();
  
  // Upload mutation
  const uploadAvatarMutation = useUploadAvatar();
  
  // Logout mutation
  const logoutMutation = useLogout();
  
  // Local state for optimistic update
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  /**
   * Handle image selection from ImagePicker
   */
  const handleImageSelected = (uri: string, file: FileInfo) => {
    haptics.light();
    
    // 1. Show preview immediately (optimistic update)
    setPreviewAvatar(uri);
    
    // 2. Create FormData from file info
    const formData = createFormDataFromFileInfo(file);
    
    // 3. Upload avatar
    uploadAvatarMutation.mutate(formData, {
      onSuccess: (response) => {
        console.log('Avatar uploaded successfully:', response.url);
        // Success toast is shown automatically by the hook
      },
      onError: (error) => {
        console.error('Avatar upload failed:', error);
        
        // 4. Revert preview on error
        setPreviewAvatar(null);
        
        // Error toast is shown automatically by the hook
      },
    });
  };

  /**
   * Handle image removal
   */
  const handleImageRemoved = () => {
    haptics.medium();
    setPreviewAvatar(null);
    showToast.info('Avatar removido');
    // Optionally: call API to remove avatar from server
  };

  /**
   * Handle logout
   */
  const handleLogout = () => {
    haptics.medium();
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.replace('/auth');
      },
    });
  };

  /**
   * Handle menu item press
   */
  const handleMenuPress = (route: string) => {
    haptics.light();
    router.push(route);
  };

  // Determine which avatar to show
  const currentAvatar = previewAvatar || profile?.avatar || DEFAULT_AVATAR;

  return (
    <SafeAreaView className="flex-1 bg-gray-100">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Animatable.View 
          animation="fadeIn" 
          duration={400} 
          className="px-5 py-4 bg-white"
        >
          <Text className="text-2xl font-bold text-gray-900">Perfil</Text>
        </Animatable.View>

        {/* Profile Card with ImagePicker */}
        <Animatable.View
          animation="fadeInUp"
          delay={100}
          duration={500}
          className="bg-white mx-5 mt-4 rounded-2xl p-6 items-center"
          style={shadows.elevation2}
        >
          {isProfileLoading ? (
            <View className="py-8">
              <ActivityIndicator size="large" color="#0E64D2" />
            </View>
          ) : (
            <>
              {/* Avatar with ImagePicker */}
              <View className="mb-4">
                <ImagePicker
                  // Callback when image is selected
                  onImageSelected={handleImageSelected}
                  
                  // Current image to display
                  currentImage={currentAvatar}
                  
                  // Placeholder text
                  placeholder="Selecionar foto"
                  
                  // Allow gallery selection
                  allowGallery={true}
                  
                  // Allow camera capture
                  allowCamera={true}
                  
                  // Allow removing image
                  allowRemove={true}
                  
                  // Show loading indicator during upload
                  isLoading={uploadAvatarMutation.isPending}
                  
                  // Callback when image is removed
                  onImageRemoved={handleImageRemoved}
                  
                  // Size of the image picker (width/height)
                  size={120}
                  
                  // Aspect ratio for cropping [width, height]
                  aspect={[1, 1]}
                  
                  // Compress image before returning
                  compress={true}
                  
                  // Max dimensions for compression
                  maxWidth={400}
                  maxHeight={400}
                  
                  // Compression quality (0-1)
                  quality={0.8}
                />
              </View>

              {/* User Name */}
              <Text className="text-xl font-semibold text-gray-900 mb-1">
                {profile?.name || 'Utilizador'}
              </Text>
              
              {/* User Email */}
              <Text className="text-sm text-gray-500 mb-5">
                {profile?.email || 'email@exemplo.com'}
              </Text>

              {/* Statistics */}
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
        </Animatable.View>

        {/* Menu Sections */}
        <Animatable.View
          animation="fadeInUp"
          delay={200}
          duration={500}
          className="mt-6 px-5"
        >
          <Text className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wide">
            Conta
          </Text>
          <View className="bg-white rounded-2xl overflow-hidden">
            {[
              { icon: User, label: 'Informações Pessoais', route: '/profile/personal' },
              { icon: Bell, label: 'Notificações', route: '/profile/notifications' },
              { icon: Settings, label: 'Configurações', route: '/settings' },
            ].map((item, index) => {
              const IconComponent = item.icon;
              const isLast = index === 2;

              return (
                <TouchableOpacity
                  key={item.route}
                  className={`flex-row items-center justify-between py-4 px-4 ${
                    !isLast ? 'border-b border-gray-100' : ''
                  }`}
                  onPress={() => handleMenuPress(item.route)}
                  activeOpacity={0.7}
                >
                  <View className="flex-row items-center gap-3">
                    <View className="w-9 h-9 rounded-lg bg-primary/10 items-center justify-center">
                      <IconComponent size={20} color="#0E64D2" />
                    </View>
                    <Text className="text-base text-gray-900 font-medium">
                      {item.label}
                    </Text>
                  </View>
                  <ChevronRight size={20} color="#A3A3A3" />
                </TouchableOpacity>
              );
            })}
          </View>
        </Animatable.View>

        {/* Logout Button */}
        <Animatable.View animation="fadeInUp" delay={300} duration={500}>
          <TouchableOpacity
            className="flex-row items-center justify-center gap-2 mx-5 mt-8 py-4 bg-white rounded-xl border border-red-200"
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <LogOut size={20} color="#EF4444" />
            <Text className="text-base font-semibold text-red-500">Sair</Text>
          </TouchableOpacity>
        </Animatable.View>

        {/* Version */}
        <Text className="text-center text-xs text-gray-400 mt-6 mb-8">
          Versão 1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Usage Notes:
 * 
 * 1. The ImagePicker component handles:
 *    - Gallery selection with expo-image-picker
 *    - Camera capture with permission handling
 *    - Image compression with expo-image-manipulator
 *    - Modal with animation and haptic feedback
 * 
 * 2. The upload process:
 *    - User selects image
 *    - Image is compressed (if enabled)
 *    - Preview is shown immediately (optimistic update)
 *    - FormData is created
 *    - Upload mutation is called
 *    - On success: server URL is returned
 *    - On error: preview is reverted
 * 
 * 3. Error handling:
 *    - Toast messages are shown automatically
 *    - Preview reverts on upload failure
 *    - Permissions are requested automatically
 * 
 * 4. Dependencies:
 *    - expo-image-picker
 *    - expo-image-manipulator
 *    - lucide-react-native
 *    - react-native-animatable
 */
