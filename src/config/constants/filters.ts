/**
 * Filter Constants
 * Predefined filter options and categories
 */

import { PropertyType, AmenityCategory, QuickFilter } from '@/types/filters';

export const PROPERTY_TYPES: PropertyType[] = [
  { id: 'luxury', label: 'Luxury', iconName: 'crown' },
  { id: 'resort', label: 'Resort', iconName: 'palmtree' },
  { id: 'business', label: 'Business', iconName: 'building-2' },
  { id: 'budget', label: 'Budget', iconName: 'piggy-bank' },
  { id: 'boutique', label: 'Boutique', iconName: 'sparkles' },
  { id: 'pensao', label: 'Pensão', iconName: 'lock' },
];

export const AMENITY_CATEGORIES: AmenityCategory[] = [
  {
    id: 'essentials',
    label: 'Essentials',
    amenities: [
      { id: 'wifi', label: 'Wi-Fi', icon: 'wifi' },
      { id: 'parking', label: 'Parking', icon: 'car' },
      { id: 'air-conditioning', label: 'Air Conditioning', icon: 'wind' },
    ],
  },
  {
    id: 'leisure',
    label: 'Leisure',
    amenities: [
      { id: 'pool', label: 'Pool', icon: 'waves' },
      { id: 'gym', label: 'Gym', icon: 'dumbbell' },
      { id: 'spa', label: 'Spa', icon: 'sparkles' },
      { id: 'beach', label: 'Beach Access', icon: 'palm-tree' },
    ],
  },
  {
    id: 'dining',
    label: 'Dining',
    amenities: [
      { id: 'restaurant', label: 'Restaurant', icon: 'utensils' },
      { id: 'bar', label: 'Bar', icon: 'wine' },
      { id: 'room-service', label: 'Room Service', icon: 'concierge-bell' },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    amenities: [
      { id: 'concierge', label: 'Concierge', icon: 'bell-concierge' },
      { id: 'laundry', label: 'Laundry', icon: 'shirt' },
      { id: 'airport-shuttle', label: 'Airport Shuttle', icon: 'plane' },
    ],
  },
];

export const SPECIAL_FEATURES = [
  { id: 'pet-friendly', label: 'Pet Friendly', icon: 'dog' },
  { id: 'family-friendly', label: 'Family Friendly', icon: 'users' },
  { id: 'romantic', label: 'Romantic', icon: 'heart' },
  { id: 'eco-friendly', label: 'Eco Friendly', icon: 'leaf' },
];

// Filtros de reserva rápida (toggles essenciais - Booking.com style)
export const BOOKING_OPTIONS = [
  { id: 'free-cancellation', label: 'Cancelamento Grátis', icon: 'calendar-x', description: 'Cancele sem custos' },
  { id: 'breakfast-included', label: 'Café da Manhã Incluído', icon: 'coffee', description: 'Pequeno-almoço incluído' },
  { id: 'instant-booking', label: 'Reserva Instantânea', icon: 'zap', description: 'Confirmação imediata' },
  { id: 'pay-at-property', label: 'Pague no Hotel', icon: 'building-2', description: 'Sem pagamento antecipado' },
];

// Classificação por estrelas (diferente de avaliação de usuários)
export const STAR_RATING_OPTIONS = [
  { value: 5, label: '5 Estrelas', description: 'Luxo' },
  { value: 4, label: '4 Estrelas', description: 'Superior' },
  { value: 3, label: '3 Estrelas', description: 'Confortável' },
  { value: 2, label: '2 Estrelas', description: 'Econômico' },
  { value: 1, label: '1 Estrela', description: 'Básico' },
];

// Distância do centro (Booking.com e Airbnb)
export const DISTANCE_OPTIONS = [
  { value: 1, label: 'Menos de 1 km' },
  { value: 3, label: 'Menos de 3 km' },
  { value: 5, label: 'Menos de 5 km' },
  { value: 10, label: 'Menos de 10 km' },
  { value: 0, label: 'Qualquer distância' },
];

// Filtros de acessibilidade (tendência 2024-2025 - 68% dos viajantes querem)
export const ACCESSIBILITY_OPTIONS = [
  { id: 'wheelchair', label: 'Acesso para Cadeira de Rodas', icon: 'accessibility' },
  { id: 'elevator', label: 'Elevador', icon: 'arrow-up-down' },
  { id: 'grab-bars', label: 'Barras de Apoio no Banheiro', icon: 'grip-horizontal' },
  { id: 'accessible-parking', label: 'Estacionamento Acessível', icon: 'square-parking' },
  { id: 'step-free', label: 'Entrada sem Degraus', icon: 'door-open' },
  { id: 'visual-aids', label: 'Auxílios Visuais', icon: 'eye' },
  { id: 'hearing-aids', label: 'Auxílios Auditivos', icon: 'ear' },
];

// Filtros para trabalho remoto (tendência pós-pandemia)
export const WORK_FRIENDLY_AMENITIES = [
  { id: 'high-speed-wifi', label: 'WiFi de Alta Velocidade', icon: 'wifi' },
  { id: 'work-desk', label: 'Mesa de Trabalho', icon: 'laptop' },
  { id: 'quiet-room', label: 'Quarto Silencioso', icon: 'volume-x' },
  { id: 'business-center', label: 'Centro de Negócios', icon: 'briefcase' },
  { id: 'meeting-room', label: 'Sala de Reuniões', icon: 'users' },
];

// Filtros de sustentabilidade (76% dos viajantes preferem hotéis eco-friendly)
export const SUSTAINABILITY_OPTIONS = [
  { id: 'eco-certified', label: 'Certificado Ecológico', icon: 'badge-check' },
  { id: 'solar-energy', label: 'Energia Solar', icon: 'sun' },
  { id: 'water-saving', label: 'Economia de Água', icon: 'droplets' },
  { id: 'no-plastic', label: 'Sem Plástico Descartável', icon: 'recycle' },
  { id: 'local-sourcing', label: 'Produtos Locais', icon: 'map-pin' },
  { id: 'carbon-neutral', label: 'Carbono Neutro', icon: 'leaf' },
];

// ============================================================
// FILTROS ESPECÍFICOS PARA PENSÕES (Estadia por Hora)
// Baseado em apps como Dayuse, BYHOURS, e características locais angolanas
// ============================================================

// Duração da estadia (por horas)
export const HOURLY_DURATION_OPTIONS = [
  { value: 2, label: '2 Horas', price: 'base' },
  { value: 4, label: '4 Horas', price: 'popular' },
  { value: 6, label: '6 Horas', price: 'extended' },
  { value: 8, label: '8 Horas', price: 'half-day' },
  { value: 12, label: 'Pernoite', price: 'overnight' },
];

// Opções de privacidade (essencial para pensões)
export const PRIVACY_OPTIONS = [
  { id: 'discrete-entrance', label: 'Entrada Discreta', icon: 'door-closed', description: 'Acesso privativo' },
  { id: 'auto-checkin', label: 'Check-in Automático', icon: 'smartphone', description: 'Sem contacto presencial' },
  { id: 'private-garage', label: 'Garagem Privativa', icon: 'car', description: 'Estacionamento coberto' },
  { id: 'no-id-required', label: 'Sem Identificação', icon: 'user-x', description: 'Anonimato garantido' },
  { id: 'soundproof', label: 'Quarto Insonorizado', icon: 'volume-x', description: 'Total privacidade sonora' },
];

// Comodidades específicas para pensões
export const PENSAO_AMENITIES = [
  { id: 'jacuzzi', label: 'Jacuzzi/Banheira', icon: 'bath' },
  { id: 'mirrors', label: 'Espelhos Decorativos', icon: 'flip-horizontal' },
  { id: 'tv-cable', label: 'TV a Cabo', icon: 'tv' },
  { id: 'air-conditioning', label: 'Ar Condicionado', icon: 'wind' },
  { id: 'minibar', label: 'Frigobar', icon: 'refrigerator' },
  { id: 'room-service', label: 'Serviço de Quarto', icon: 'concierge-bell' },
  { id: 'champagne', label: 'Champanhe Disponível', icon: 'wine' },
  { id: 'mood-lighting', label: 'Iluminação Ambiente', icon: 'lightbulb' },
  { id: 'bluetooth-speaker', label: 'Som Bluetooth', icon: 'speaker' },
];

// Ambiente/Tema do quarto
export const ROOM_THEME_OPTIONS = [
  { id: 'romantic', label: 'Romântico', icon: 'heart', color: '#EC4899' },
  { id: 'luxury', label: 'Luxo', icon: 'crown', color: '#F59E0B' },
  { id: 'thematic', label: 'Temático', icon: 'sparkles', color: '#8B5CF6' },
  { id: 'simple', label: 'Simples', icon: 'home', color: '#6B7280' },
  { id: 'modern', label: 'Moderno', icon: 'zap', color: '#3B82F6' },
];

// Opções de pagamento (importante para discrição)
export const PAYMENT_PRIVACY_OPTIONS = [
  { id: 'cash', label: 'Dinheiro', icon: 'banknote', description: 'Pagamento em espécie' },
  { id: 'multicaixa', label: 'Multicaixa Express', icon: 'smartphone', description: 'Pagamento móvel' },
  { id: 'card-discrete', label: 'Cartão (nome discreto)', icon: 'credit-card', description: 'Fatura discreta' },
  { id: 'pix', label: 'Transferência', icon: 'send', description: 'Pagamento instantâneo' },
];

// Disponibilidade (pensões têm horários específicos)
export const AVAILABILITY_OPTIONS = [
  { id: '24h', label: 'Aberto 24 Horas', icon: 'clock' },
  { id: 'late-night', label: 'Até Madrugada', icon: 'moon' },
  { id: 'daytime', label: 'Apenas Diurno', icon: 'sun' },
  { id: 'instant', label: 'Disponível Agora', icon: 'zap' },
];

export const QUICK_FILTERS: QuickFilter[] = [
  { id: 'beach', label: 'Beach Access', filterKey: 'amenities', value: ['beach'] },
  { id: 'top-rated', label: '4+ Stars', filterKey: 'minRating', value: 4 },
  { id: 'budget', label: 'Under 150K', filterKey: 'priceRange', value: [0, 150000] },
  { id: 'luxury', label: 'Luxury', filterKey: 'propertyTypes', value: ['luxury'] },
];

export const PRICE_RANGE_CONFIG = {
  min: 0,
  max: 600000,
  step: 10000,
  currency: 'Kz',
};

export const RATING_OPTIONS = [
  { value: 0, label: 'All' },
  { value: 3, label: '3+ Stars' },
  { value: 4, label: '4+ Stars' },
  { value: 4.5, label: '4.5+ Stars' },
];

export const GUEST_CAPACITY_OPTIONS = [
  { value: 1, label: '1+ Guest' },
  { value: 2, label: '2+ Guests' },
  { value: 4, label: '4+ Guests' },
  { value: 6, label: '6+ Guests' },
];
