/**
 * HotelReviewsSection
 * Average + latest reviews on the hotel detail screen, each with a "Útil" button.
 * Data and the helpful mutation live in the screen; this component only renders.
 */

import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Star, ThumbsUp } from 'lucide-react-native';
import type { HotelReviews, Review } from '@/mappers';
import { formatDate } from '@/utils/formatters';
import { colors } from '@theme';

interface HotelReviewsSectionProps {
  data: HotelReviews;
  onMarkHelpful: (reviewId: number) => void;
  /** Review whose helpful vote is being sent */
  pendingReviewId?: number | null;
}

function HelpfulButton({ review, pending, onPress }: { review: Review; pending: boolean; onPress: () => void }) {
  const voted = review.votedByMe;
  const color = voted ? colors.primary : '#737373';
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={voted || pending}
      className={`flex-row items-center self-start gap-1.5 mt-3 px-3 min-h-[36px] rounded-full ${
        voted ? 'bg-blue-50' : 'bg-white border border-gray-200'
      }`}
      accessibilityRole="button"
      accessibilityState={{ disabled: voted || pending, selected: voted }}
      accessibilityLabel={
        voted
          ? `Marcou como útil. ${review.helpful} pessoas acharam útil`
          : `Marcar como útil. ${review.helpful} pessoas acharam útil`
      }
      hitSlop={6}
    >
      {pending ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <ThumbsUp size={14} color={color} fill={voted ? color : 'transparent'} strokeWidth={2} />
      )}
      <Text className={`text-xs font-medium ${voted ? 'text-primary' : 'text-gray-600'}`}>
        {voted ? 'Útil' : 'Útil?'}
        {review.helpful > 0 ? ` · ${review.helpful}` : ''}
      </Text>
    </TouchableOpacity>
  );
}

export function HotelReviewsSection({ data, onMarkHelpful, pendingReviewId }: HotelReviewsSectionProps) {
  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-gray-900">Avaliações</Text>
        <View className="flex-row items-center gap-1">
          <Star size={16} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
          <Text className="text-sm font-semibold text-gray-900">{data.averageRating.toFixed(1)}</Text>
          <Text className="text-sm text-gray-500">({data.total} avaliações)</Text>
        </View>
      </View>

      <View className="gap-4">
        {data.reviews.map((review) => (
          <View key={review.id} className="bg-gray-50 p-4 rounded-xl">
            <View className="flex-row items-center gap-3 mb-3">
              <View className="w-10 h-10 rounded-full bg-gray-200 items-center justify-center">
                <Text className="text-lg font-semibold text-gray-600">
                  {review.author.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-sm font-semibold text-gray-900">{review.author.name}</Text>
                <Text className="text-xs text-gray-500">{formatDate(review.date)}</Text>
              </View>
              <View className="flex-row items-center gap-1 bg-amber-100 px-2 py-1 rounded-lg">
                <Star size={12} color="#F59E0B" fill="#F59E0B" strokeWidth={0} />
                <Text className="text-xs font-semibold text-amber-700">{review.rating}</Text>
              </View>
            </View>
            <Text className="text-sm text-gray-600 leading-5" numberOfLines={3}>
              {review.comment}
            </Text>
            <HelpfulButton
              review={review}
              pending={pendingReviewId === review.id}
              onPress={() => onMarkHelpful(review.id)}
            />
          </View>
        ))}
      </View>
      {/* No "see all" button: there is no full reviews screen yet */}
    </View>
  );
}
