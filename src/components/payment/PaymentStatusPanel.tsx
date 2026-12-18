/**
 * PaymentStatusPanel
 * Full-screen states of the payment flow: processing, waiting for the
 * mobile-money confirmation, failure, timeout and room unavailable (409).
 */

import { View, Text, ActivityIndicator } from 'react-native';
import { Smartphone, XCircle, Clock, CalendarX } from 'lucide-react-native';
import { Button } from '@/components/ui';
import { colors } from '@theme';
import type { PaymentFlowStep } from '@/hooks/usePaymentFlow';

interface PaymentStatusPanelProps {
  step: PaymentFlowStep;
  method: 'card' | 'mobile-money';
  phoneNumber?: string | null;
  errorMessage?: string | null;
  onRetry: () => void;
  onCheckAgain: () => void;
  onChangeDates: () => void;
  onViewBookings: () => void;
}

function Layout({
  icon,
  title,
  message,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  message?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <View className="flex-1 justify-center items-center px-8" accessibilityLiveRegion="polite">
      <View className="mb-6">{icon}</View>
      <Text className="text-xl font-bold text-gray-900 text-center mb-2">{title}</Text>
      {message ? <Text className="text-base text-gray-500 text-center mb-8">{message}</Text> : null}
      <View className="w-full gap-3">{children}</View>
    </View>
  );
}

export function PaymentStatusPanel({
  step,
  method,
  phoneNumber,
  errorMessage,
  onRetry,
  onCheckAgain,
  onChangeDates,
  onViewBookings,
}: PaymentStatusPanelProps) {
  switch (step) {
    case 'creating':
      return (
        <Layout
          icon={<ActivityIndicator size="large" color={colors.primary} />}
          title="A processar a sua reserva..."
          message="Não feche a aplicação."
        />
      );
    case 'checkout':
      return (
        <Layout
          icon={<ActivityIndicator size="large" color={colors.primary} />}
          title="Conclua o pagamento"
          message="Termine o pagamento na página segura do cartão. Voltaremos aqui automaticamente."
        />
      );
    case 'waiting':
      return method === 'mobile-money' ? (
        <Layout
          icon={<Smartphone size={64} color={colors.primary} />}
          title="Confirme no seu telemóvel"
          message={`Enviámos um pedido de pagamento para ${phoneNumber ?? 'o seu número'}. Aprove-o na app do Multicaixa Express / Unitel Money.`}
        >
          <View className="flex-row items-center justify-center gap-2">
            <ActivityIndicator size="small" color={colors.primary} />
            <Text className="text-sm text-gray-500">A aguardar confirmação...</Text>
          </View>
        </Layout>
      ) : (
        <Layout
          icon={<ActivityIndicator size="large" color={colors.primary} />}
          title="A confirmar o pagamento..."
          message="Isto pode demorar alguns segundos."
        />
      );
    case 'timeout':
      return (
        <Layout
          icon={<Clock size={64} color={colors.warning} />}
          title="Ainda sem confirmação"
          message="Não recebemos a confirmação do pagamento em 2 minutos. Se já aprovou, verifique novamente; a sua reserva fica pendente até o pagamento ser confirmado."
        >
          <Button fullWidth onPress={onCheckAgain}>Verificar novamente</Button>
          <Button fullWidth variant="outline" onPress={onRetry}>Tentar outro pagamento</Button>
          <Button fullWidth variant="ghost" onPress={onViewBookings}>Ver as minhas reservas</Button>
        </Layout>
      );
    case 'failed':
      return (
        <Layout
          icon={<XCircle size={64} color={colors.error} />}
          title="Pagamento não concluído"
          message={errorMessage}
        >
          <Button fullWidth onPress={onRetry}>Tentar novamente</Button>
        </Layout>
      );
    case 'unavailable':
      return (
        <Layout
          icon={<CalendarX size={64} color={colors.warning} />}
          title="Quarto indisponível"
          message="Este quarto já não está disponível para as datas escolhidas. Escolha outras datas ou outro quarto."
        >
          <Button fullWidth onPress={onChangeDates}>Alterar datas</Button>
        </Layout>
      );
    default:
      return null;
  }
}
