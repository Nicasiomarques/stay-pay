/**
 * Review Screen
 * Screen for submitting a hotel review after stay completion
 */

import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Star, ArrowLeft } from 'lucide-react-native';
import { Button, AuthGuardScreen, useAuthCheck } from '@/components/ui';
import { useCreateReview } from '@/hooks/queries';
import { colors } from '@theme';

type ReviewScreenParams = {
  hotelId: string;
  bookingId: string;
  hotelName?: string;
};

const RATING_LABELS: Record<number, string> = {
  1: 'Péssimo',
  2: 'Ruim',
  3: 'Regular',
  4: 'Bom',
  5: 'Excelente',
};

export default function ReviewScreen() {
  const router = useRouter();
  const { hotelId, bookingId, hotelName } = useLocalSearchParams<ReviewScreenParams>();
  const isAuthenticated = useAuthCheck();
  
  const safeHotelName = hotelName || 'Hotel';
  const numericHotelId = Number(hotelId) || 0;
  const safeBookingId = bookingId || '';

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ rating?: string; comment?: string }>({});

  const createReviewMutation = useCreateReview(numericHotelId);

  const validateForm = useCallback(() => {
    const newErrors: { rating?: string; comment?: string } = {};

    if (rating === 0) {
      newErrors.rating = 'Selecione uma avaliação';
    }

    if (comment.length < 10) {
      newErrors.comment = 'O comentário deve ter pelo menos 10 caracteres';
    } else if (comment.length > 1000) {
      newErrors.comment = 'O comentário deve ter no máximo 1000 caracteres';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [rating, comment]);

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await createReviewMutation.mutateAsync({
        bookingId: safeBookingId,
        rating,
        comment,
      });

      Alert.alert(
        'Obrigado!',
        'Sua avaliação foi enviada com sucesso.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      // Error is handled by useCreateReview's onError callback
      console.error('Error submitting review:', error);
    }
  }, [validateForm, createReviewMutation, safeBookingId, rating, comment, router]);

  const handleStarPress = useCallback((value: number) => {
    setRating(value);
    setErrors((prev) => ({ ...prev, rating: undefined }));
  }, []);

  const handleCommentChange = useCallback((text: string) => {
    setComment(text);
    setErrors((prev) => ({ ...prev, comment: undefined }));
  }, []);

  const isLoading = createReviewMutation.isPending;
  const canSubmit = rating > 0 && comment.length >= 10 && numericHotelId > 0;

  // Show loading while checking auth
  if (isAuthenticated === null) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 justify-center items-center bg-white">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-base text-gray-500">
            Verificando...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show auth guard if not authenticated
  if (!isAuthenticated) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <AuthGuardScreen
          title="Autenticação necessária"
          message="Você precisa fazer login para avaliar hotéis"
          buttonText="Fazer Login"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <Animatable.View
          animation="fadeInDown"
          duration={500}
          className="bg-white px-6 py-4 border-b border-gray-200"
        >
          <View className="flex-row items-center gap-4">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <ArrowLeft size={24} color={colors.gray900} />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900">
                Avaliar Hotel
              </Text>
              <Text className="text-sm text-gray-500" numberOfLines={1}>
                {safeHotelName}
              </Text>
            </View>
          </View>
        </Animatable.View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="p-6"
          keyboardShouldPersistTaps="handled"
        >
          {/* Hotel Info Card */}
          <Animatable.View animation="fadeInUp" duration={500} className="mb-6">
            <View className="bg-white rounded-2xl p-4 border border-gray-200">
              <Text className="text-lg font-semibold text-gray-900 mb-1">
                {safeHotelName}
              </Text>
              <Text className="text-sm text-gray-500">
                Como foi sua experiência?
              </Text>
            </View>
          </Animatable.View>

          {/* Rating Section */}
          <Animatable.View animation="fadeInUp" delay={100} duration={500}>
            <View className="bg-white rounded-2xl p-4 mb-4 border border-gray-200">
              <Text className="text-base font-semibold text-gray-900 mb-4">
                Sua Avaliação *
              </Text>

              {/* Star Rating */}
              <View className="flex-row justify-center gap-3 mb-4">
                {[1, 2, 3, 4, 5].map((value) => (
                  <TouchableOpacity
                    key={value}
                    onPress={() => handleStarPress(value)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Animatable.View
                      animation={rating >= value ? 'pulse' : undefined}
                      duration={300}
                    >
                      <Star
                        size={40}
                        color={value <= rating ? '#F59E0B' : colors.gray300}
                        fill={value <= rating ? '#F59E0B' : 'transparent'}
                        strokeWidth={value <= rating ? 0 : 1.5}
                      />
                    </Animatable.View>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Rating Label */}
              <View className="items-center">
                {rating > 0 ? (
                  <Animatable.Text
                    animation="fadeIn"
                    duration={300}
                    className="text-base font-semibold"
                    style={{ color: colors.primary }}
                  >
                    {RATING_LABELS[rating]}
                  </Animatable.Text>
                ) : (
                  <Text className="text-sm text-gray-400">
                    Toque em uma estrela para avaliar
                  </Text>
                )}
              </View>

              {errors.rating && (
                <Text className="text-xs text-error mt-3 text-center">
                  {errors.rating}
                </Text>
              )}
            </View>
          </Animatable.View>

          {/* Comment Section */}
          <Animatable.View animation="fadeInUp" delay={200} duration={500}>
            <View className="bg-white rounded-2xl p-4 mb-4 border border-gray-200">
              <Text className="text-base font-semibold text-gray-900 mb-2">
                Seu Comentário *
              </Text>
              <Text className="text-xs text-gray-400 mb-3">
                Mínimo 10 caracteres • Máximo 1000 caracteres
              </Text>

              <TextInput
                className="w-full min-h-[150px] p-3 bg-gray-50 rounded-xl text-base text-gray-900 border border-gray-200"
                placeholder="Conte-nos sobre sua experiência no hotel..."
                placeholderTextColor={colors.gray400}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
                value={comment}
                onChangeText={handleCommentChange}
                maxLength={1000}
              />

              <View className="flex-row justify-between items-center mt-2">
                {errors.comment ? (
                  <Text className="text-xs text-error">{errors.comment}</Text>
                ) : (
                  <View />
                )}
                <Text className="text-xs text-gray-400">
                  {comment.length}/1000
                </Text>
              </View>
            </View>
          </Animatable.View>

          {/* Tips Card */}
          <Animatable.View animation="fadeInUp" delay={300} duration={500}>
            <View className="bg-blue-50 rounded-2xl p-4 mb-6 border border-blue-100">
              <Text className="text-sm font-semibold text-primary mb-2">
                Dicas para uma boa avaliação:
              </Text>
              <Text className="text-xs text-gray-600 mb-1">
                • Descreva o que você mais gostou
              </Text>
              <Text className="text-xs text-gray-600 mb-1">
                • Mencione pontos de melhoria
              </Text>
              <Text className="text-xs text-gray-600">
                • Ajude outros viajantes com sua experiência
              </Text>
            </View>
          </Animatable.View>
        </ScrollView>

        {/* Bottom Submit Button */}
        <Animatable.View
          animation="slideInUp"
          duration={500}
          className="p-6 bg-white border-t border-gray-200"
        >
          <Button
            size="lg"
            fullWidth
            onPress={handleSubmit}
            disabled={!canSubmit || isLoading}
            loading={isLoading}
          >
            {isLoading ? 'Enviando...' : 'Enviar Avaliação'}
          </Button>
        </Animatable.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}