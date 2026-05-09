import React from 'react';
import { View, Text, FlatList, Dimensions, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOffers } from '@/hooks/queries';
import { OfferCard } from '@/components/home-screen/OfferCard';
import { Loading } from '@/components/ui/Loading';
import { Offer } from '@/types/offer';
import { AlertCircle, RefreshCw } from 'lucide-react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function SpecialOffersScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = React.useState(false);

  const { data, isLoading, error, refetch } = useOffers();

  const offers = data?.offers || [];

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderOffer = ({ item }: { item: Offer }) => (
    <OfferCard
      id={item.id}
      hotelId={item.hotelId}
      title={item.title}
      description={item.description}
      discountPercent={item.discountPercent}
      originalPrice={item.originalPrice}
      discountedPrice={item.discountedPrice}
      image={item.image}
      hotelName={item.hotelName}
      hotelLocation={item.hotelLocation}
      services={item.services}
    />
  );

  if (isLoading && !refreshing) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="pt-4 px-5">
          <Text className="text-2xl font-bold text-gray-900">Ofertas Especiais</Text>
          <Text className="text-sm text-gray-500 mt-1">
            Descubra as melhores promoções
          </Text>
        </View>
        <View className="flex-1 justify-center items-center">
          <Loading message="A carregar ofertas..." />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="pt-4 px-5">
          <Text className="text-2xl font-bold text-gray-900">Ofertas Especiais</Text>
          <Text className="text-sm text-gray-500 mt-1">
            Descubra as melhores promoções
          </Text>
        </View>
        <View className="flex-1 justify-center items-center px-5">
          <View className="items-center">
            <AlertCircle size={48} color="#EF4444" />
            <Text className="text-base text-gray-600 mt-4 text-center">
              Erro ao carregar ofertas
            </Text>
            <TouchableOpacity
              onPress={() => refetch()}
              className="flex-row items-center gap-2 mt-4 px-4 py-2 bg-[#0E64D2] rounded-lg"
            >
              <RefreshCw size={16} color="#FFFFFF" />
              <Text className="text-white font-medium">Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      {/* Header */}
      <View className="pt-4 px-5 pb-4 border-b border-gray-100">
        <Text className="text-2xl font-bold text-gray-900">Ofertas Especiais</Text>
        <Text className="text-sm text-gray-500 mt-1">
          Descubra as melhores promoções de hotéis
        </Text>
      </View>

      {offers.length === 0 ? (
        <View className="flex-1 justify-center items-center px-5">
          <View className="items-center">
            <Text className="text-lg font-semibold text-gray-900">
              Nenhuma oferta disponível
            </Text>
            <Text className="text-base text-gray-500 mt-2 text-center">
              Volte mais tarde para novas promoções
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          data={offers}
          renderItem={renderOffer}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingVertical: 16,
          }}
          ItemSeparatorComponent={() => <View className="h-4" />}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0E64D2"
              colors={['#0E64D2']}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}