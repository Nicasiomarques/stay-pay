import React from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOffers } from '@/hooks/queries';
import { OfferCard } from '@/components/home-screen/OfferCard';
import { Loading } from '@/components/ui/Loading';
import { Offer } from '@/types/offer';
import { AlertCircle } from 'lucide-react-native';
import { Button, ScreenHeader } from '@/components/ui';
import { getApiErrorMessage } from '@/utils';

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
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <ScreenHeader title="Ofertas especiais" />
        <View className="flex-1 justify-center items-center">
          <Loading message="A carregar ofertas..." />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        <ScreenHeader title="Ofertas especiais" />
        <View className="flex-1 justify-center items-center px-5">
          <View className="items-center">
            <AlertCircle size={48} color="#EF4444" />
            <Text className="text-lg font-semibold text-gray-900 mt-4 text-center">
              Erro ao carregar ofertas
            </Text>
            <Text className="text-sm text-gray-500 mt-2 mb-6 text-center">
              {getApiErrorMessage(error, 'Tente novamente dentro de instantes.')}
            </Text>
            <Button onPress={() => refetch()}>Tentar novamente</Button>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <ScreenHeader title="Ofertas especiais" subtitle="As melhores promoções de hotéis" />

      {offers.length === 0 ? (
        <View className="flex-1 justify-center items-center px-5">
          <View className="items-center">
            <Text className="text-lg font-semibold text-gray-900">
              Nenhuma oferta disponível
            </Text>
            <Text className="text-base text-gray-500 mt-2 mb-6 text-center">
              Volte mais tarde para novas promoções.
            </Text>
            <Button onPress={() => router.replace('/(tabs)')}>Explorar hotéis</Button>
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