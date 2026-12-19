/**
 * AuthPrompt Component
 * Shows a friendly prompt to login when user accesses protected features
 * Allows public browsing but encourages login for full features
 */

import { View, Text, ScrollView } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, usePathname } from 'expo-router';
import { Lock, LogIn, Heart, Calendar, User, BookmarkPlus, Smartphone, ClipboardList, Star, UserCircle, ShieldCheck, Zap, Search } from 'lucide-react-native';
import { Button } from './button';
import { TabPageHeader } from '@/components/layout/TabPageHeader';
import { colors } from '@theme';

interface AuthPromptProps {
  icon?: 'favorites' | 'bookings' | 'profile' | 'generic';
  title?: string;
  message?: string;
  features?: { icon: React.ComponentType<{ size?: number; color?: string }>; text: string }[];
  primaryActionText?: string;
  secondaryActionText?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  showHeader?: boolean;
  headerTitle?: string;
}

const iconMap = {
  favorites: Heart,
  bookings: Calendar,
  profile: User,
  generic: Lock,
};

// Only features that exist in the app today (no price alerts, receipts or saved cards)
const defaultContent = {
  favorites: {
    title: 'Guarde os seus favoritos',
    message: 'Inicie sessão para guardar hotéis e encontrá-los facilmente quando quiser reservar.',
    features: [
      { icon: BookmarkPlus, text: 'Guarde os hotéis de que gosta' },
      { icon: Smartphone, text: 'Disponíveis em qualquer dispositivo' },
    ],
    headerTitle: 'Favoritos',
  },
  bookings: {
    title: 'Acompanhe as suas reservas',
    message: 'Inicie sessão para ver o estado das suas reservas e avaliar as suas estadias.',
    features: [
      { icon: ClipboardList, text: 'Todas as suas reservas num só lugar' },
      { icon: Star, text: 'Avalie os hotéis onde ficou' },
    ],
    headerTitle: 'Minhas Reservas',
  },
  profile: {
    title: 'Entre na sua conta',
    message: 'Inicie sessão para gerir os seus dados e reservas.',
    features: [
      { icon: UserCircle, text: 'Dados pessoais e foto de perfil' },
      { icon: Search, text: 'Recomendações à sua medida' },
    ],
    headerTitle: 'Perfil',
  },
  generic: {
    title: 'Inicie sessão para continuar',
    message: 'Esta funcionalidade precisa de uma conta StayGo.',
    features: [
      { icon: ShieldCheck, text: 'Dados protegidos' },
      { icon: Zap, text: 'Reserva rápida' },
    ],
    headerTitle: '',
  },
};

export function AuthPrompt({
  icon = 'generic',
  title,
  message,
  features,
  primaryActionText = 'Iniciar sessão',
  secondaryActionText = 'Explorar Hotéis',
  onPrimaryAction,
  onSecondaryAction,
  showHeader = true,
  headerTitle,
}: AuthPromptProps) {
  const router = useRouter();
  const pathname = usePathname();
  const IconComponent = iconMap[icon];
  const content = defaultContent[icon];

  const handlePrimaryAction = () => {
    if (onPrimaryAction) {
      onPrimaryAction();
    } else {
      router.push({ pathname: '/auth', params: { returnTo: pathname } });
    }
  };

  const handleSecondaryAction = () => {
    if (onSecondaryAction) {
      onSecondaryAction();
    } else {
      router.push('/(tabs)');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      {showHeader && <TabPageHeader title={headerTitle || content.headerTitle} />}

      {/* Scrolls when the window is short (e.g. 1024×640 with the top navigation) */}
      <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, paddingBottom: 96 }}>
      {/* Content — style (not className): NativeWind ignores className on Animatable.View */}
      <Animatable.View
        animation="fadeIn"
        duration={250}
        useNativeDriver
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 32 }}
      >
        {/* Icon */}
        <View
          className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-6"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <IconComponent size={48} color={colors.primary} strokeWidth={1.5} />
        </View>

        {/* Title */}
        <Text className="text-2xl font-bold text-gray-900 mb-3 text-center" accessibilityRole="header">
          {title || content.title}
        </Text>

        {/* Message */}
        <Text className="text-base text-gray-500 text-center mb-8 max-w-[340px] leading-relaxed">
          {message || content.message}
        </Text>

        {/* Features */}
        <View className="w-full max-w-[320px] mb-8">
          {(features || content.features).map((feature, index) => (
            <View
              key={index}
              className="flex-row items-center mb-3 bg-white p-3 rounded-xl"
              style={{
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <feature.icon size={18} color={colors.primary} />
              <Text className="text-base text-gray-700 ml-3">{feature.text}</Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <View className="w-full max-w-[320px] gap-4">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={handlePrimaryAction}
            accessibilityLabel={primaryActionText}
          >
            <LogIn size={20} color="#FFFFFF" />
            <Text className="text-white font-semibold text-base">
              {primaryActionText}
            </Text>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onPress={handleSecondaryAction}
          >
            <Text className="text-gray-600 font-medium text-base">
              {secondaryActionText}
            </Text>
          </Button>
        </View>

        {/* Trust indicators */}
        <View className="mt-8 flex-row items-center gap-2">
          <Lock size={14} color={colors.gray400} />
          <Text className="text-xs text-gray-500">
            Os seus dados estão protegidos
          </Text>
        </View>
      </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

/**
 * Hook to check if user is authenticated
 * Returns null while loading, true/false when determined
 */
export { useAuthCheck } from './AuthGuardScreen';

/**
 * Loading screen component
 */
export { AuthLoadingScreen } from './AuthGuardScreen';
