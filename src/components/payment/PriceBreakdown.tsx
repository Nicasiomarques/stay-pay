/**
 * PriceBreakdown
 * Shows subtotal / service fee / tax / total. When `isEstimate` is true the
 * values were computed locally and the server will recalculate them.
 */

import { View, Text } from 'react-native';
import { Card } from '@/components/ui';
import { formatCurrency } from '@/utils';

interface PriceBreakdownProps {
  pricing: { subtotal: number; serviceFee: number; tax: number; total: number };
  subtotalLabel?: string;
  isEstimate?: boolean;
  title?: string;
  totalLabel?: string;
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <View className="flex-row justify-between items-center mb-2">
      <Text className="text-sm text-gray-500">{label}</Text>
      <Text className="text-sm font-semibold text-gray-900">{formatCurrency(value)}</Text>
    </View>
  );
}

export function PriceBreakdown({
  pricing,
  subtotalLabel = 'Subtotal',
  isEstimate = false,
  title = 'Resumo de Preços',
  totalLabel,
}: PriceBreakdownProps) {
  return (
    <Card className="p-4">
      <Text className="text-lg font-semibold text-gray-900 mb-4">{title}</Text>
      <Row label={subtotalLabel} value={pricing.subtotal} />
      <Row label="Taxa de serviço" value={pricing.serviceFee} />
      <Row label="Impostos (8%)" value={pricing.tax} />
      <View className="h-px bg-gray-200 my-3" />
      <View className="flex-row justify-between items-center">
        <Text className="text-lg font-semibold text-gray-900">
          {totalLabel ?? (isEstimate ? 'Total estimado' : 'Total a pagar')}
        </Text>
        <Text className="text-xl font-bold text-primary">{formatCurrency(pricing.total)}</Text>
      </View>
      {isEstimate && (
        <Text className="text-xs text-gray-500 mt-3">
          O valor final é confirmado pelo servidor ao criar a reserva.
        </Text>
      )}
    </Card>
  );
}
