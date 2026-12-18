/**
 * PaymentMethodSelector
 * Card (paid on the provider's secure checkout) or Mobile Money.
 */

import { View, Text, Pressable } from 'react-native';
import { CreditCard, Smartphone, Check } from 'lucide-react-native';
import { colors } from '@theme';
import type { PaymentMethod } from '@/contexts';

const METHODS: {
  id: PaymentMethod;
  icon: typeof CreditCard;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'card',
    icon: CreditCard,
    title: 'Cartão de Crédito/Débito',
    subtitle: 'Pagamento seguro na página do processador',
  },
  {
    id: 'mobile',
    icon: Smartphone,
    title: 'Mobile Money',
    subtitle: 'Multicaixa Express, Unitel Money',
  },
];

interface PaymentMethodSelectorProps {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled?: boolean;
}

export function PaymentMethodSelector({ value, onChange, disabled }: PaymentMethodSelectorProps) {
  return (
    <View className="gap-3" accessibilityRole="radiogroup">
      {METHODS.map((method) => {
        const isSelected = value === method.id;
        const Icon = method.icon;
        return (
          <Pressable
            key={method.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: isSelected, disabled }}
            accessibilityLabel={method.title}
            disabled={disabled}
            className={`flex-row items-center p-4 bg-white rounded-xl border-2 ${
              isSelected ? 'border-primary' : 'border-gray-200'
            }`}
            style={isSelected ? { backgroundColor: colors.primary + '10' } : undefined}
            onPress={() => onChange(method.id)}
          >
            <View className="w-12 h-12 rounded-full bg-gray-100 items-center justify-center mr-3">
              <Icon size={24} color={isSelected ? colors.primary : colors.gray600} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900 mb-1">{method.title}</Text>
              <Text className="text-sm text-gray-500">{method.subtitle}</Text>
            </View>
            {isSelected && (
              <View className="w-7 h-7 rounded-full bg-primary items-center justify-center">
                <Check size={20} color={colors.white} />
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
