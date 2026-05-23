/**
 * AuthPrompt Component
 * Shows a friendly prompt to login when user accesses protected features
 * Allows public browsing but encourages login for full features
 */

import { View, Text, Image } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Lock, LogIn, Heart, Calendar, User, BookmarkPlus, Bell, Smartphone, ClipboardList, Star, FileText, UserCircle, CreditCard, Settings, ShieldCheck, Zap } from 'lucide-react-native';
import { Button } from './button';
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

const defaultContent = {
  favorites: {
    title: 'Acesse seus favoritos',
    message: 'Salve seus hotéis preferidos e encontre-os facilmente quando quiser reservar.',
    features: [
      { icon: BookmarkPlus, text: 'Salve hotéis ilimitados' },
      { icon: Bell, text: 'Receba alertas de preço' },
      { icon: Smartphone, text: 'Sincronize entre dispositivos' },
    ],
    headerTitle: 'Favoritos',
  },
  bookings: {
    title: 'Gerencie suas reservas',
    message: 'Acompanhe suas reservas, faça check-in e avalie sua experiência.',
    features: [
      { icon: ClipboardList, text: 'Veja todas suas reservas' },
      { icon: Star, text: 'Avalie hotéis' },
      { icon: FileText, text: 'Baixe comprovantes' },
    ],
    headerTitle: 'Minhas Reservas',
  },
  profile: {
    title: 'Complete seu perfil',
    message: 'Personalize sua experiência e acesse recursos exclusivos.',
    features: [
      { icon: UserCircle, text: 'Informações pessoais' },
      { icon: CreditCard, text: 'Métodos de pagamento' },
      { icon: Settings, text: 'Preferências de notificações' },
    ],
    headerTitle: 'Perfil',
  },
  generic: {
    title: 'Faça login para continuar',
    message: 'Acesse recursos exclusivos e personalize sua experiência.',
    features: [
      { icon: Zap, text: 'Recursos exclusivos' },
      { icon: ShieldCheck, text: 'Dados protegidos' },
      { icon: Zap, text: 'Acesso rápido' },
    ],
    headerTitle: '',
  },
};

export function AuthPrompt({
  icon = 'generic',
  title,
  message,
  features,
  primaryActionText = 'Fazer Login',
  secondaryActionText = 'Explorar Hotéis',
  onPrimaryAction,
  onSecondaryAction,
  showHeader = true,
  headerTitle,
}: AuthPromptProps) {
  const router = useRouter();
  const IconComponent = iconMap[icon];
  const content = defaultContent[icon];

  const handlePrimaryAction = () => {
    if (onPrimaryAction) {
      onPrimaryAction();
    } else {
      router.push('/auth');
    }
  };

  const handleSecondaryAction = () => {
    if (onSecondaryAction) {
      onSecondaryAction();
    } else {
      router.push('/');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      {showHeader && (
        <Animatable.View
          animation="fadeInDown"
          duration={500}
          className="bg-white px-6 pt-4 pb-4 border-b border-gray-200"
        >
          <Text className="text-[28px] font-bold text-gray-900 mb-1">
            {headerTitle || content.headerTitle}
          </Text>
        </Animatable.View>
      )}

      {/* Content */}
      <View className="flex-1 justify-center items-center px-6">
        {/* Icon */}
        <Animatable.View
          animation="bounceIn"
          duration={1000}
          className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-6"
        >
          <IconComponent size={48} color={colors.primary} strokeWidth={1.5} />
        </Animatable.View>

        {/* Title */}
        <Animatable.View animation="fadeInUp" duration={500} delay={200}>
          <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">
            {title || content.title}
          </Text>
        </Animatable.View>

        {/* Message */}
        <Animatable.View animation="fadeInUp" duration={500} delay={300}>
          <Text className="text-base text-gray-500 text-center mb-8 max-w-[300px] leading-relaxed">
            {message || content.message}
          </Text>
        </Animatable.View>

        {/* Features */}
        <Animatable.View 
          animation="fadeInUp" 
          duration={500} 
          delay={400}
          className="w-full max-w-[320px] mb-8"
        >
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
        </Animatable.View>

        {/* Actions */}
        <Animatable.View 
          animation="fadeInUp" 
          duration={500} 
          delay={500}
          className="w-full max-w-[320px] gap-4"
        >
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onPress={handlePrimaryAction}
            className="flex-row items-center justify-center gap-2"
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
            <Text className="text-gray-500 font-medium text-base">
              {secondaryActionText}
            </Text>
          </Button>
        </Animatable.View>

        {/* Trust indicators */}
        <Animatable.View 
          animation="fadeIn" 
          duration={500} 
          delay={600}
          className="mt-8 flex-row items-center gap-2"
        >
          <Lock size={14} color={colors.gray400} />
          <Text className="text-xs text-gray-400">
            Seus dados estão protegidos
          </Text>
        </Animatable.View>
      </View>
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
