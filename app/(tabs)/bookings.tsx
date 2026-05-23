import { useState, useMemo } from 'react';
import { View, Text, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Card, Button } from '@/components/ui';
import { Calendar, MapPin, ChevronRight, Star } from 'lucide-react-native';
import { useBookings } from '@/hooks/queries';
import { AuthPrompt, useAuthCheck } from '@/components/ui';
import { colors } from '@theme';
import { BookingListItem } from '@/mappers';

interface BookingWithReviewStatus extends BookingListItem {
  canReview: boolean;
  hasReview: boolean;
}

export default function BookingsScreen() {
  const router = useRouter();
  const isAuthenticated = useAuthCheck();
  const { data, isLoading, error, refetch } = useBookings(undefined, { enabled: isAuthenticated === true });

  // Process bookings to determine which can be reviewed
  const processedBookings = useMemo((): BookingWithReviewStatus[] => {
    const now = new Date();
    
    return (data?.bookings || []).map((booking) => {
      const checkOutDate = new Date(booking.checkOut);
      const isPast = checkOutDate < now;
      // For now, we'll assume no review exists - in production, you'd check from API
      const hasReview = (booking as any).hasReview || false;
      
      return {
        ...booking,
        canReview: isPast && !hasReview && booking.status === 'Completed',
        hasReview,
      };
    });
  }, [data?.bookings]);

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={colors.primary} />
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
        icon="bookings"
        onSecondaryAction={() => router.push('/')}
      />
    );
  }

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-gray-500">
            Carregando reservas...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Erro ao carregar reservas
          </Text>
          <Text className="text-sm text-gray-500 text-center">
            {error instanceof Error ? error.message : 'Erro desconhecido'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const bookings = processedBookings;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return colors.status.confirmed;
      case 'Completed':
        return colors.status.completed;
      case 'Cancelled':
        return colors.status.cancelled;
      default:
        return colors.gray500;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'Confirmed':
        return 'Confirmada';
      case 'Completed':
        return 'Concluída';
      case 'Cancelled':
        return 'Cancelada';
      default:
        return status;
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <Animatable.View
        animation="fadeInDown"
        duration={500}
        className="bg-white px-6 pt-4 pb-4 border-b border-gray-200"
      >
        <Text className="text-[28px] font-bold text-gray-900 mb-1">
          Minhas Reservas
        </Text>
        <Text className="text-sm text-gray-500">
          {bookings.length} reserva{bookings.length !== 1 ? 's' : ''}
        </Text>
      </Animatable.View>

      {bookings.length === 0 ? (
        <Animatable.View
          animation="fadeIn"
          delay={200}
          className="flex-1 justify-center items-center p-6"
        >
          <Text className="text-lg font-semibold text-gray-900 mb-2">
            Nenhuma reserva ainda
          </Text>
          <Text className="text-sm text-gray-500 text-center">
            Suas reservas aparecerão aqui
          </Text>
        </Animatable.View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <Animatable.View
              animation="fadeInUp"
              delay={index * 100}
              duration={500}
            >
              <Card className="p-4 mb-4">
                <TouchableOpacity onPress={() => router.push(`/booking/${item.id}`)}>
                  <View className="flex-row justify-between items-center mb-3">
                    <Text className="text-lg font-semibold text-gray-900 flex-1">
                      {item.hotel}
                    </Text>
                    <Animatable.View
                      animation="fadeIn"
                      delay={index * 100 + 200}
                      className="px-3 py-1 rounded-xl"
                      style={{ backgroundColor: getStatusColor(item.status) + '20' }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </Animatable.View>
                  </View>

                  <View className="gap-2 mb-3">
                    <View className="flex-row items-center gap-2">
                      <MapPin size={16} color={colors.gray500} />
                      <Text className="text-sm text-gray-500">{item.location}</Text>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <Calendar size={16} color={colors.gray500} />
                      <Text className="text-sm text-gray-500">
                        {new Date(item.checkIn).toLocaleDateString('pt-PT')} - {new Date(item.checkOut).toLocaleDateString('pt-PT')}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Review Button for Completed Bookings */}
                {(item as BookingWithReviewStatus).canReview && (
                  <Animatable.View
                    animation="fadeIn"
                    delay={index * 100 + 300}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <Button
                      size="sm"
                      variant="outline"
                      fullWidth
                      onPress={() => router.push(`/review?hotelId=${item.hotelId}&bookingId=${item.id}&hotelName=${encodeURIComponent(item.hotel)}`)}
                    >
                      <View className="flex-row items-center gap-2">
                        <Star size={16} color={colors.primary} fill={colors.primary} />
                        <Text className="text-primary font-semibold">Avaliar Hotel</Text>
                      </View>
                    </Button>
                  </Animatable.View>
                )}

                {/* Already Reviewed Indicator */}
                {(item as BookingWithReviewStatus).hasReview && (
                  <Animatable.View
                    animation="fadeIn"
                    delay={index * 100 + 300}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <View className="flex-row items-center justify-center gap-2 bg-green-50 py-2 rounded-lg">
                      <Star size={16} color={colors.success} fill={colors.success} />
                      <Text className="text-sm font-medium text-success">
                        Você já avaliou este hotel
                      </Text>
                    </View>
                  </Animatable.View>
                )}

                {/* Show chevron only when there's no review action */}
                {!(item as BookingWithReviewStatus).canReview && !(item as BookingWithReviewStatus).hasReview && (
                  <View className="flex-row justify-between items-center pt-3 border-t border-gray-200">
                    <Text className="text-xs font-semibold text-gray-400">
                      #{item.id}
                    </Text>
                    <ChevronRight size={20} color={colors.gray400} />
                  </View>
                )}
              </Card>
            </Animatable.View>
          )}
          contentContainerClassName="p-6 pb-28"
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}
