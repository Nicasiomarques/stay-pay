/**
 * Offers Gateway
 * API calls for special offers (bundle) endpoints
 */

import { IHttpClient } from '@/lib/httpClient';
import { Offer } from '@/types/offer';

interface ApiOffer {
  id: number;
  title: string;
  description?: string;
  discountPercentage: number;
  originalPrice: number;
  discountedPrice: number;
  hotelId: number;
  hotel: {
    id: number;
    name: string;
    location: string;
    image: string;
  };
  services: string[];
  servicePrices?: number[];
}

interface ApiOffersResponse {
  offers: ApiOffer[];
  meta?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

const mapApiOfferToOffer = (apiOffer: ApiOffer): Offer => ({
  id: apiOffer.id,
  hotelId: apiOffer.hotelId,
  title: apiOffer.title,
  description: apiOffer.description || '',
  discountPercent: apiOffer.discountPercentage,
  originalPrice: apiOffer.originalPrice,
  discountedPrice: apiOffer.discountedPrice,
  image: apiOffer.hotel.image,
  hotelName: apiOffer.hotel.name,
  hotelLocation: apiOffer.hotel.location,
  services: apiOffer.services || [],
  servicePrices: apiOffer.servicePrices || [],
});

export interface OffersListResponse {
  offers: Offer[];
  meta?: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export const createOffersGateway = (httpClient: IHttpClient) => {
  /**
   * Fetch all special offers with optional pagination
   */
  const getOffers = async (params?: {
    page?: number;
    limit?: number;
  }): Promise<OffersListResponse> => {
    const response = await httpClient.get<ApiOffersResponse>('/offers', {
      params,
    });

    return {
      offers: (response.data.offers || []).map(mapApiOfferToOffer),
      meta: response.data.meta,
    };
  };

  return {
    getOffers,
  };
};

export type OffersGateway = ReturnType<typeof createOffersGateway>;