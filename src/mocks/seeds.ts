import type { Server } from 'miragejs';
import type { AppRegistry } from './server';

export function seedData(server: Server<AppRegistry>) {
  // Create hotels with all data from hotels.ts
  const hotels = [
    {
      id: 1,
      name: 'Epic Sana Luanda Hotel',
      location: 'Marginal de Luanda',
      latitude: -8.8142,
      longitude: 13.2305,
      rating: 4.8,
      reviews: 342,
      price: 180000,
      distance: '1.2 km',
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel 5 estrelas situado na Marginal de Luanda com vista privilegiada para o Atlântico. Oferece quartos luxuosos, piscina infinita e spa completo.',
      amenities: ['wifi', 'pool', 'gym', 'parking', 'restaurant', 'bar', 'spa', 'concierge'],
      category: 'luxury',
      categories: ['luxury', 'hotel', 'business'],
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        'https://images.unsplash.com/photo-1682221568203-16f33b35e57d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxib3V0aXF1ZSUyMGhvdGVsJTIwbG9iYnl8ZW58MXx8fHwxNzYzODIxMjI5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
        'https://images.unsplash.com/photo-1729717949948-56b52db111dd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3RlbCUyMHBvb2wlMjByZXNvcnR8ZW58MXx8fHwxNzYzODM3MzU5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '1-1', type: 'Quarto Standard Vista Mar', price: 180000, capacity: 2 },
        { id: '1-2', type: 'Suíte Executive', price: 280000, capacity: 4 },
        { id: '1-3', type: 'Suíte Presidencial', price: 450000, capacity: 6 },
      ]
    },
    {
      id: 2,
      name: 'Hotel Trópico',
      location: 'Baixa de Luanda',
      latitude: -8.8071,
      longitude: 13.2338,
      rating: 4.3,
      reviews: 198,
      price: 95000,
      distance: '0.8 km',
      category: 'hotel',
      image: 'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel histórico no coração da Baixa de Luanda. Arquitetura colonial com todas as comodidades modernas. Próximo aos principais pontos turísticos.',
      amenities: ['wifi', 'gym', 'parking', 'restaurant', 'concierge'],
      images: [
        'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '2-1', type: 'Quarto Standard', price: 95000, capacity: 2 },
        { id: '2-2', type: 'Quarto Superior', price: 135000, capacity: 3 },
      ]
    },
    {
      id: 3,
      name: 'Ilha Resort & Spa',
      location: 'Ilha de Luanda',
      latitude: -8.7873,
      longitude: 13.2473,
      rating: 4.9,
      reviews: 456,
      price: 220000,
      distance: '4.5 km',
      category: 'resort',
      image: 'https://images.unsplash.com/photo-1716084380738-ea83a1c17716?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwaG90ZWwlMjBuaWdodHxlbnwxfHx8fDE3NjM4NDI5MTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Resort exclusivo na paradisíaca Ilha de Luanda. Praias privadas, restaurantes à beira-mar e um dos melhores spas de Angola.',
      amenities: ['wifi', 'pool', 'gym', 'parking', 'restaurant', 'bar', 'spa', 'beach'],
      category: 'resort',
      categories: ['resort', 'luxury'],
      image: 'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Resort tropical na península do Mussulo. Águas cristalinas, praias de areia branca e infraestrutura completa para férias inesquecíveis.',
      amenities: ['wifi', 'pool', 'gym', 'parking', 'restaurant', 'bar', 'beach', 'spa'],
      images: [
        'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '4-1', type: 'Quarto Vista Oceano', price: 260000, capacity: 2 },
        { id: '4-2', type: 'Vila Deluxe na Praia', price: 420000, capacity: 4 },
      ]
    },
    {
      id: 5,
      name: 'Talatona Convention Hotel',
      location: 'Talatona, Luanda',
      latitude: -8.9439,
      longitude: 13.1705,
      rating: 4.5,
      reviews: 223,
      price: 145000,
      distance: '8 km',
      category: 'hotel',
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel moderno em Talatona, ideal para negócios e lazer. Centro de convenções, restaurantes gourmet e fácil acesso ao aeroporto.',
      amenities: ['wifi', 'pool', 'gym', 'parking', 'restaurant', 'bar', 'concierge'],
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '5-1', type: 'Quarto Business', price: 145000, capacity: 2 },
        { id: '5-2', type: 'Suíte Executive', price: 210000, capacity: 3 },
      ]
    },
    {
      id: 6,
      name: 'Pousada Sangano',
      location: 'Sangano, Benguela',
      latitude: -12.7333,
      longitude: 13.3667,
      rating: 4.6,
      reviews: 165,
      price: 85000,
      distance: '450 km',
      category: 'inn',
      image: 'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Pousada à beira-mar em Sangano, conhecida por suas ondas perfeitas para surf. Ambiente descontraído e vista espetacular do pôr-do-sol.',
      amenities: ['wifi', 'pool', 'parking', 'restaurant', 'bar', 'beach'],
      images: [
        'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '6-1', type: 'Quarto Standard', price: 85000, capacity: 2 },
        { id: '6-2', type: 'Quarto Vista Mar', price: 115000, capacity: 3 },
      ]
    },
    {
      id: 7,
      name: 'Hotel Restinga',
      location: 'Lobito, Benguela',
      latitude: -12.3543,
      longitude: 13.5367,
      rating: 4.2,
      reviews: 142,
      price: 78000,
      distance: '430 km',
      category: 'hotel',
      image: 'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel tradicional no Lobito com vista para a famosa Restinga. Localização central com acesso à praia e ao porto.',
      amenities: ['wifi', 'parking', 'restaurant', 'bar'],
      images: [
        'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '7-1', type: 'Quarto Standard', price: 78000, capacity: 2 },
        { id: '7-2', type: 'Quarto Duplo', price: 95000, capacity: 2 },
      ]
    },
    {
      id: 8,
      name: 'Flamingo Lodge',
      location: 'Namibe',
      latitude: -15.1875,
      longitude: 12.1519,
      rating: 4.4,
      reviews: 98,
      price: 105000,
      distance: '780 km',
      category: 'inn',
      image: 'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Lodge exclusivo no deserto do Namibe. Experiência única entre o deserto e o mar, perfeito para aventureiros e amantes da natureza.',
      amenities: ['wifi', 'pool', 'parking', 'restaurant', 'bar'],
      images: [
        'https://images.unsplash.com/photo-1729717949712-1c51422693d1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMHJlc29ydCUyMGhvdGVsfGVufDF8fHx8MTc2Mzc3NjI0Nnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '8-1', type: 'Quarto Safari', price: 105000, capacity: 2 },
        { id: '8-2', type: 'Suite Deserto', price: 165000, capacity: 3 },
      ]
    },
    {
      id: 9,
      name: 'Hotel Baia Farta',
      location: 'Baía Farta, Benguela',
      latitude: -12.6533,
      longitude: 13.1783,
      rating: 4.1,
      reviews: 87,
      price: 68000,
      distance: '470 km',
      category: 'budget',
      image: 'https://images.unsplash.com/photo-1716084380738-ea83a1c17716?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwaG90ZWwlMjBuaWdodHxlbnwxfHx8fDE3NjM4NDI5MTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel acolhedor na tranquila Baía Farta. Ideal para quem procura descanso e contato com a natureza.',
      amenities: ['wifi', 'parking', 'restaurant', 'beach'],
      images: [
        'https://images.unsplash.com/photo-1716084380738-ea83a1c17716?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaXR5JTIwaG90ZWwlMjBuaWdodHxlbnwxfHx8fDE3NjM4NDI5MTh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '9-1', type: 'Quarto Standard', price: 68000, capacity: 2 },
        { id: '9-2', type: 'Quarto Familiar', price: 98000, capacity: 4 },
      ]
    },
    {
      id: 10,
      name: 'Pousada Kalandula',
      location: 'Quedas de Kalandula, Malanje',
      latitude: -9.0750,
      longitude: 16.0033,
      rating: 4.0,
      reviews: 72,
      price: 72000,
      distance: '420 km',
      category: 'inn',
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Pousada próxima às espetaculares Quedas de Kalandula. Vistas impressionantes das segundas maiores quedas de água de África.',
      amenities: ['wifi', 'parking', 'restaurant'],
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '10-1', type: 'Quarto Standard', price: 72000, capacity: 2 },
        { id: '10-2', type: 'Quarto Vista Cataratas', price: 95000, capacity: 2 },
      ]
    },
    {
      id: 11,
      name: 'Intercontinental Luanda',
      location: 'Miramar, Luanda',
      latitude: -8.8188,
      longitude: 13.2462,
      rating: 4.7,
      reviews: 389,
      price: 195000,
      distance: '2.5 km',
      category: 'luxury',
      categories: ['luxury', 'hotel', 'business', 'boutique'],
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel internacional de luxo no Miramar. Padrão internacional de serviço com restaurantes premiados e spa de classe mundial.',
      amenities: ['wifi', 'pool', 'gym', 'parking', 'restaurant', 'bar', 'spa', 'concierge'],
      images: [
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '11-1', type: 'Quarto Deluxe', price: 195000, capacity: 2 },
        { id: '11-2', type: 'Suíte Executive', price: 310000, capacity: 3 },
        { id: '11-3', type: 'Suíte Presidencial', price: 520000, capacity: 4 },
      ]
    },
    {
      id: 12,
      name: 'Hotel Bela Vista',
      location: 'Huambo',
      latitude: -12.7694,
      longitude: 15.7361,
      rating: 4.0,
      reviews: 115,
      price: 82000,
      distance: '550 km',
      category: 'hotel',
      image: 'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      description: 'Hotel no coração do Huambo, cidade das Jacarandás. Conforto e hospitalidade no planalto central de Angola.',
      amenities: ['wifi', 'parking', 'restaurant', 'bar'],
      images: [
        'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      ],
      rooms: [
        { id: '12-1', type: 'Quarto Standard', price: 82000, capacity: 2 },
        { id: '12-2', type: 'Quarto Superior', price: 110000, capacity: 3 },
      ]
    },
    // Pensões (Estadia por Hora)
    {
      id: 101,
      name: 'Pensão Lua Cheia',
      location: 'Maianga, Luanda',
      latitude: -8.8127,
      longitude: 13.2260,
      rating: 4.5,
      reviews: 89,
      price: 15000, // preço base (2h)
      distance: '2.3 km',
      category: 'pensao',
      image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3RlbCUyMHJvb20lMjByb21hbnRpY3xlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Pensão discreta com quartos temáticos e total privacidade. Ideal para casais que procuram conforto e discrição.',
      amenities: ['wifi', 'air-conditioning', 'parking'],
      images: [
        'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3RlbCUyMHJvb20lMjByb21hbnRpY3xlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      rooms: [
        { id: '101-1', type: 'Quarto Romântico', price: 15000, capacity: 2 },
      ],
      pensaoDetails: {
        hourlyPrices: [
          { duration: 2, price: 15000 },
          { duration: 4, price: 25000 },
          { duration: 6, price: 35000 },
          { duration: 8, price: 45000 },
          { duration: 12, price: 60000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin', 'private-garage'],
        roomTheme: 'romantic',
        pensaoAmenities: ['jacuzzi', 'mood-lighting', 'tv-cable', 'air-conditioning'],
        availability: '24h',
      },
    },
    {
      id: 102,
      name: 'Motel Estrela do Sul',
      location: 'Viana, Luanda',
      latitude: -8.9124,
      longitude: 13.3581,
      rating: 4.2,
      reviews: 156,
      price: 12000,
      distance: '8.5 km',
      category: 'pensao',
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBiZWRyb29tfGVufDF8fHx8MTc2MzgzMTI2NHww&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Motel moderno com garagem privativa em cada quarto. Check-in automático e total anonimato garantido.',
      amenities: ['wifi', 'air-conditioning', 'parking'],
      images: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBiZWRyb29tfGVufDF8fHx8MTc2MzgzMTI2NHww&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      rooms: [
        { id: '102-1', type: 'Quarto Standard', price: 12000, capacity: 2 },
      ],
      pensaoDetails: {
        hourlyPrices: [
          { duration: 2, price: 12000 },
          { duration: 4, price: 20000 },
          { duration: 6, price: 28000 },
          { duration: 8, price: 36000 },
          { duration: 12, price: 50000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin', 'private-garage', 'no-id-required'],
        roomTheme: 'modern',
        pensaoAmenities: ['tv-cable', 'air-conditioning', 'minibar'],
        availability: '24h',
      },
    },
    {
      id: 103,
      name: 'Pensão Refúgio Secreto',
      location: 'Talatona, Luanda',
      latitude: -8.9456,
      longitude: 13.1725,
      rating: 4.7,
      reviews: 67,
      price: 20000,
      distance: '10 km',
      category: 'pensao',
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBzdWl0ZXxlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'O mais luxuoso da categoria em Luanda. Suítes temáticas com jacuzzi, espelhos decorativos e som ambiente.',
      amenities: ['wifi', 'air-conditioning', 'parking', 'room-service'],
      images: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBzdWl0ZXxlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      rooms: [
        { id: '103-1', type: 'Suíte Luxo', price: 20000, capacity: 2 },
      ],
      pensaoDetails: {
        hourlyPrices: [
          { duration: 2, price: 20000 },
          { duration: 4, price: 35000 },
          { duration: 6, price: 48000 },
          { duration: 8, price: 60000 },
          { duration: 12, price: 80000 },
        ],
        privacyFeatures: ['discrete-entrance', 'auto-checkin', 'private-garage', 'soundproof'],
        roomTheme: 'luxury',
        pensaoAmenities: ['jacuzzi', 'decorative-mirrors', 'mood-lighting', 'bluetooth-speaker', 'champagne', 'room-service'],
        availability: '24h',
      },
    },
    {
      id: 104,
      name: 'Motel Brisa do Mar',
      location: 'Ilha de Luanda',
      latitude: -8.7823,
      longitude: 13.2582,
      rating: 4.3,
      reviews: 42,
      price: 18000,
      distance: '5 km',
      category: 'pensao',
      image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMGhvdGVsJTIwcm9vbXxlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      description: 'Localizado na Ilha de Luanda com vista para o mar. Ambiente romântico e descontraído.',
      amenities: ['wifi', 'air-conditioning', 'parking'],
      images: [
        'https://images.unsplash.com/photo-1566665797739-1674de7a421a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiZWFjaCUyMGhvdGVsJTIwcm9vbXxlbnwxfHx8fDE3NjM4MzEyNjR8MA&ixlib=rb-4.1.0&q=80&w=1080',
      ],
      rooms: [
        { id: '104-1', type: 'Quarto Vista Mar', price: 18000, capacity: 2 },
      ],
      pensaoDetails: {
        hourlyPrices: [
          { duration: 2, price: 18000 },
          { duration: 4, price: 30000 },
          { duration: 6, price: 42000 },
          { duration: 8, price: 52000 },
          { duration: 12, price: 70000 },
        ],
        privacyFeatures: ['discrete-entrance', 'private-garage'],
        roomTheme: 'romantic',
        pensaoAmenities: ['jacuzzi', 'mood-lighting', 'tv-cable', 'minibar'],
        availability: 'late-night',
      },
    },
  ];

  hotels.forEach(hotel => {
    const { latitude, longitude, ...rest } = hotel;
    server.create('hotel', {
      ...rest,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
    } as Record<string, unknown>);
  });

  // Create demo user
  const demoUser = server.create('user', {
    id: 'user_demo',
    name: 'Nicasio Silva',
    email: 'nicasio@email.com',
    phone: '+244 900 000 000',
    password: 'demo123',
    avatar: null,
    createdAt: new Date().toISOString(),
    preferences: {
      language: 'pt',
      currency: 'AOA',
      notifications: true,
    },
  });

  // Create auth token for demo user (for development)
  server.create('authToken', {
    userId: demoUser.id,
    token: 'demo_token_123',
    refreshToken: 'demo_refresh_token_123',
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    createdAt: new Date().toISOString(),
  });

  // Create sample favorites for demo user
  const favoritedHotels = [1, 3, 11]; // Epic Sana, Ilha Resort, Intercontinental
  favoritedHotels.forEach((hotelId, index) => {
    server.create('favorite', {
      userId: demoUser.id,
      hotelId,
      addedAt: new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000).toISOString(), // Stagger by weeks
    });
  });

  // Create sample bookings for demo user
  const now = Date.now();
  const bookingsData = [
    {
      hotelId: 1, // Epic Sana
      roomId: '1-2',
      checkIn: new Date(now + 15 * 24 * 60 * 60 * 1000).toISOString(), // 15 days from now
      checkOut: new Date(now + 18 * 24 * 60 * 60 * 1000).toISOString(), // 18 days from now
      status: 'Confirmed',
      subtotal: 840000, // 3 nights * 280000
    },
    {
      hotelId: 3, // Ilha Resort
      roomId: '3-1',
      checkIn: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
      checkOut: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days ago
      status: 'Completed',
      subtotal: 660000, // 3 nights * 220000
    },
    {
      hotelId: 11, // Intercontinental
      roomId: '11-1',
      checkIn: new Date(now + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      checkOut: new Date(now + 35 * 24 * 60 * 60 * 1000).toISOString(), // 35 days from now
      status: 'Confirmed',
      subtotal: 975000, // 5 nights * 195000
    },
  ];

  bookingsData.forEach((bookingData, index) => {
    const serviceFee = bookingData.subtotal * 0.1;
    const tax = bookingData.subtotal * 0.14;
    const total = bookingData.subtotal + serviceFee + tax;

    server.create('booking', {
      id: `BK-2025-${String(index + 1).padStart(6, '0')}`,
      userId: demoUser.id,
      hotelId: bookingData.hotelId,
      roomId: bookingData.roomId,
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: 2,
      guestDetails: {
        name: demoUser.name,
        email: demoUser.email,
        phone: demoUser.phone,
      },
      paymentMethod: 'card',
      paymentDetails: {
        cardNumber: '**** **** **** 4242',
        cardHolder: demoUser.name,
      },
      pricing: {
        subtotal: bookingData.subtotal,
        serviceFee,
        tax,
        total,
      },
      status: bookingData.status as 'Confirmed' | 'Cancelled' | 'Completed',
      confirmationCode: `CNF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=BK-2025-${String(index + 1).padStart(6, '0')}`,
      createdAt: new Date(Date.now() - (30 - index * 10) * 24 * 60 * 60 * 1000).toISOString(),
    });
  });

  // Create sample reviews for each hotel
  hotels.forEach((hotel, index) => {
    const reviewCount = Math.min(3, hotel.reviews);
    for (let i = 0; i < reviewCount; i++) {
      server.create('review', {
        hotelId: hotel.id,
        userId: demoUser.id,
        bookingId: `BK-2024-${String(index * 10 + i).padStart(6, '0')}`,
        author: {
          name: i === 0 ? 'Ana Silva' : i === 1 ? 'Carlos Mendes' : 'Maria Santos',
          avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
        },
        rating: i === 0 ? 5 : i === 1 ? 4 : 5,
        date: new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000).toISOString(),
        comment: i === 0
          ? 'Estadia absolutamente incrível! A equipe foi extremamente prestativa e o quarto estava impecável.'
          : i === 1
          ? 'Ótimo hotel com excelentes comodidades. A área da piscina estava linda.'
          : 'Perfeito para uma escapadela romântica. As vistas eram deslumbrantes e o serviço foi impecável.',
        helpful: Math.floor(Math.random() * 30) + 5,
        images: [],
      });
    }
  });

  // Create special deals (Ofertas Especiais)
  const deals = [
    {
      id: '1',
      title: 'Fim de Semana em Luanda',
      subtitle: 'Hotéis selecionados',
      discount: 25,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600',
      backgroundColor: '#0E64D2',
      validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      title: 'Escapada ao Mussulo',
      subtitle: 'Resorts à beira-mar',
      discount: 30,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
      backgroundColor: '#10B981',
      validUntil: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      title: 'Aventura na Kalandula',
      subtitle: 'Lodges e pousadas',
      discount: 20,
      image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600',
      backgroundColor: '#F59E0B',
      validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  deals.forEach(deal => server.create('deal', deal));

  // Create trending destinations (Destinos em Alta)
  const trendingDestinations = [
    {
      id: '1',
      name: 'Luanda',
      province: 'Luanda',
      image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400',
      hotelsCount: 156,
      trending: true,
    },
    {
      id: '2',
      name: 'Ilha do Mussulo',
      province: 'Luanda',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400',
      hotelsCount: 24,
      trending: true,
    },
    {
      id: '3',
      name: 'Benguela',
      province: 'Benguela',
      image: 'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400',
      hotelsCount: 45,
      trending: false,
    },
    {
      id: '4',
      name: 'Lubango',
      province: 'Huíla',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400',
      hotelsCount: 32,
      trending: true,
    },
    {
      id: '5',
      name: 'Namibe',
      province: 'Namibe',
      image: 'https://images.unsplash.com/photo-1682687220742-aba13b6e50ba?w=400',
      hotelsCount: 18,
      trending: false,
    },
  ];

  trendingDestinations.forEach(dest => server.create('trendingDestination', dest));

  // Create last minute deals (Ofertas de Última Hora) – names/locations match seeded hotels
  const lastMinuteDeals = [
    {
      id: 1,
      hotelId: 1,
      name: 'Epic Sana Luanda Hotel',
      location: 'Marginal de Luanda',
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.8,
      originalPrice: 180000,
      discountedPrice: 126000,
      expiresAt: new Date(Date.now() + 2.5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 2,
      hotelId: 2,
      name: 'Hotel Trópico',
      location: 'Baixa de Luanda',
      image: 'https://images.unsplash.com/photo-1694595437436-2ccf5a95591f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBob3RlbCUyMGV4dGVyaW9yfGVufDF8fHx8MTc2MzgxMTE1N3ww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.3,
      originalPrice: 95000,
      discountedPrice: 66500,
      expiresAt: new Date(Date.now() + 5.25 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 3,
      hotelId: 11,
      name: 'Intercontinental Luanda',
      location: 'Miramar, Luanda',
      image: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsdXh1cnklMjBob3RlbCUyMHJvb218ZW58MXx8fHwxNzYzODMxMjY0fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
      rating: 4.7,
      originalPrice: 195000,
      discountedPrice: 136500,
      expiresAt: new Date(Date.now() + 1.75 * 60 * 60 * 1000).toISOString(),
    },
  ];

  lastMinuteDeals.forEach(deal => server.create('lastMinuteDeal', deal as any));
}
