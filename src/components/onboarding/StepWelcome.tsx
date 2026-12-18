/**
 * StepWelcome
 * Primeira tela do onboarding - Boas-vindas e input de telefone
 */

import { View, Text } from 'react-native';
import { FadeInView } from '@/components/ui/FadeInView';
import { IsometricHotel } from '@/components/illustrations';
import { PhoneInput } from '@/components/ui/PhoneInput';
import { useOnboarding } from '@/contexts';
import { isValidAngolanPhone } from '@/utils/phone';

export function StepWelcome() {
  const { state, setPhoneNumber } = useOnboarding();
  const { preferences } = state;

  const handlePhoneChange = (value: string) => {
    setPhoneNumber(value, preferences.phoneCountryCode);
  };

  return (
    <View className="items-center">
      {/* Ilustração 3D do Hotel */}
      <FadeInView animation="zoomIn" duration={400} className="w-[280px] h-[280px] mb-6">
        <IsometricHotel width={280} height={280} />
      </FadeInView>

      {/* Título */}
      <FadeInView animation="fadeInUp" delay={100}>
        <Text
          className="text-4xl font-bold text-gray-900 text-center leading-10 mb-3"
          accessibilityRole="header"
        >
          Fique com estilo!{'\n'}Reserve com um sorriso!
        </Text>
      </FadeInView>

      {/* Subtítulo */}
      <Text className="text-base text-gray-500 text-center leading-6 mb-6 px-4">
        A sua estadia perfeita está a uma reserva de distância. Reserve agora e
        crie momentos inesquecíveis.
      </Text>

      {/* Input de Telefone */}
      <Text className="text-sm text-gray-600 text-center mb-4 px-4">
        Indique o seu telemóvel para receber a confirmação das reservas.
      </Text>
      <View className="w-full mb-6">
        <PhoneInput
          value={preferences.phoneNumber}
          onChangeText={handlePhoneChange}
          error={
            preferences.phoneNumber.length === 9 && !isValidAngolanPhone(preferences.phoneNumber)
              ? 'O número deve começar por 9'
              : undefined
          }
        />
      </View>
    </View>
  );
}
