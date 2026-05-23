export interface Room {
  id: string;
  type: string;
  price: number;
  capacity: number;
}

/**
 * Detalhes específicos para Pensões (estadia por hora)
 */
export interface PensaoDetails {
  /** Preços por duração em horas */
  hourlyPrices: {
    duration: number; // horas (2, 4, 6, 8, 12)
    price: number;
  }[];
  /** IDs das opções de privacidade disponíveis */
  privacyFeatures: string[];
  /** ID do tema do quarto */
  roomTheme?: string;
  /** IDs das amenidades específicas de pensão */
  pensaoAmenities: string[];
  /** ID da disponibilidade (24h, late-night, daytime, instant) */
  availability: string;
}

export interface Hotel {
  id: number;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  rating: number;
  reviews: number;
  price: number;
  minPrice: number;
  maxPrice: number;
  distance?: string;
  image: string;
  description: string;
  amenities: string[];
  images: string[];
  rooms: Room[];
  /** Categoria do estabelecimento (hotel, pensao, luxury, resort, inn, budget, boutique, business) */
  category?: string;
  /** Detalhes específicos se for pensão */
  pensaoDetails?: PensaoDetails;
}
