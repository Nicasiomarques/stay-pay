import { Server, Response } from 'miragejs';
import type { Request } from 'miragejs';
import type { AppRegistry } from '../server';

function withPriceRange(hotel: any) {
  const rooms = hotel.rooms || [];
  if (rooms.length === 0) {
    return {
      ...hotel,
      minPrice: hotel.price,
      maxPrice: hotel.price,
    };
  }
  const prices = rooms.map((r: any) => r.price);
  return {
    ...hotel,
    minPrice: Math.min(...prices),
    maxPrice: Math.max(...prices),
  };
}

function haversineDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function hotelsRoutes(server: Server<AppRegistry>) {
  // IMPORTANT: Register specific routes BEFORE generic ones with params
  // MirageJS matches routes in order, so /api/hotels/featured must come before /api/hotels/:id

  console.log('🔧 Registering hotels routes...');

  // GET /api/hotels/nearby - Get hotels near a location
  server.get('/hotels/nearby', (schema, request) => {
    const getParam = (key: string): string | undefined => {
      const value = request.queryParams[key];
      if (!value) return undefined;
      return Array.isArray(value) ? value[0] : value;
    };

    const latParam = getParam('latitude');
    const lngParam = getParam('longitude');
    const radiusParam = getParam('radius');

    if (!latParam || !lngParam) {
      return new Response(400, {}, {
        error: { code: 'VALIDATION_ERROR', message: 'latitude and longitude are required' }
      });
    }

    const userLat = parseFloat(latParam);
    const userLng = parseFloat(lngParam);
    const radius = radiusParam ? parseFloat(radiusParam) : 10;

    let hotels = schema.all('hotel').models;

    const nearby = hotels
      .map(hotel => {
        const lat = hotel.latitude;
        const lng = hotel.longitude;
        if (lat == null || lng == null) return null;
        const dist = haversineDistance(userLat, userLng, lat, lng);
        return { hotel, distance: dist };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null && item.distance <= radius)
      .sort((a, b) => a.distance - b.distance)
       .map(({ hotel, distance }) => ({
         ...hotel,
         distance: `${distance.toFixed(1)} km`,
       }));

     return { hotels: nearby.map(withPriceRange) };
   });

   // GET /api/hotels/featured - Get featured hotels
  server.get('/hotels/featured', (schema, request) => {
    console.log('✅ Featured hotels route hit');
    const limitParam = request.queryParams.limit;
    const limit = parseInt(Array.isArray(limitParam) ? limitParam[0] : limitParam || '3');
    const hotels = schema.all('hotel').models;

    // Get top-rated hotels
    const featured = hotels
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);

    return { hotels: featured.map(withPriceRange) };
  });

  // GET /api/hotels/popular - Get popular hotels
  server.get('/hotels/popular', (schema, request) => {
    const limitParam = request.queryParams.limit;
    const limit = parseInt(Array.isArray(limitParam) ? limitParam[0] : limitParam || '10');
    const hotels = schema.all('hotel').models;

    // Get hotels with rating >= 4.7
    const popular = hotels
      .filter(hotel => hotel.rating >= 4.7)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, limit);

    return { hotels: popular.map(withPriceRange) };
  });

  // GET /api/hotels/:hotelId/rooms/availability - Check room availability
  server.get('/hotels/:hotelId/rooms/availability', (schema, request) => {
    const hotelId = request.params.hotelId;
    const checkInParam = request.queryParams.checkIn;
    const checkOutParam = request.queryParams.checkOut;
    const guestsParam = request.queryParams.guests;

    const checkIn = Array.isArray(checkInParam) ? checkInParam[0] : checkInParam;
    const checkOut = Array.isArray(checkOutParam) ? checkOutParam[0] : checkOutParam;
    const guests = Array.isArray(guestsParam) ? guestsParam[0] : guestsParam;

    if (!checkIn || !checkOut || !guests) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Parâmetros obrigatórios: checkIn, checkOut, guests' } }
      );
    }

    const hotel = schema.find('hotel', hotelId);
    if (!hotel) {
      return new Response(
        404,
        {},
        { error: { code: 'NOT_FOUND', message: 'Hotel não encontrado' } }
      );
    }

    const guestCount = parseInt(guests);
    const availableRooms = hotel.rooms.map((room: any) => ({
      ...room,
      available: room.capacity >= guestCount,
      remainingRooms: Math.floor(Math.random() * 10) + 1, // Mock availability
    }));

    return {
      available: availableRooms.some((room: any) => room.available),
      rooms: availableRooms,
    };
  });

  // GET /api/hotels/:id - Get hotel details
  server.get('/hotels/:id', (schema, request) => {
    const id = request.params.id;
    const hotel = schema.find('hotel', id);

    if (!hotel) {
      return new Response(
        404,
        {},
        { error: { code: 'NOT_FOUND', message: 'Hotel não encontrado' } }
      );
    }

    return { hotel: withPriceRange(hotel) };
  });

  // GET /api/hotels - Search and filter hotels
  server.get('/hotels', (schema, request) => {
    let hotels = schema.all('hotel').models;

    // Extract and normalize query params (handle string arrays)
    const getParam = (key: string): string | undefined => {
      const value = request.queryParams[key];
      if (!value) return undefined;
      return Array.isArray(value) ? value[0] : value;
    };

    const location = getParam('location');
    const minPrice = getParam('minPrice');
    const maxPrice = getParam('maxPrice');
    const minRating = getParam('minRating');
    const guests = getParam('guests');
    const sortBy = getParam('sortBy');
    const page = getParam('page') || '1';
    const limitParam = getParam('limit') ?? getParam('perPage');
    const limit = limitParam || '10';

    // Amenities and categories can be arrays
    const amenitiesParam = request.queryParams.amenities;
    const amenities = amenitiesParam ? (Array.isArray(amenitiesParam) ? amenitiesParam : [amenitiesParam]) : null;

    const categoriesParam = request.queryParams.categories;
    const categories = categoriesParam ? (Array.isArray(categoriesParam) ? categoriesParam : [categoriesParam]) : null;

    // Filter by location
    if (location) {
      hotels = hotels.filter(hotel =>
        hotel.location.toLowerCase().includes(location.toLowerCase()) ||
        hotel.name.toLowerCase().includes(location.toLowerCase())
      );
    }

    // Filter by price range (intersection with hotel's price range)
    if (minPrice || maxPrice) {
      const min = minPrice ? parseInt(minPrice) : -Infinity;
      const max = maxPrice ? parseInt(maxPrice) : Infinity;

      hotels = hotels.filter(hotel => {
        const roomPrices = (hotel.rooms || []).map((r: any) => r.price);
        const hMin = roomPrices.length > 0 ? Math.min(...roomPrices) : hotel.price;
        const hMax = roomPrices.length > 0 ? Math.max(...roomPrices) : hotel.price;
        return hMax >= min && hMin <= max;
      });
    }

    // Filter by rating
    if (minRating) {
      hotels = hotels.filter(hotel => hotel.rating >= parseFloat(minRating));
    }

    // Filter by amenities
    if (amenities) {
      hotels = hotels.filter(hotel =>
        amenities.every(amenity => hotel.amenities.includes(amenity))
      );
    }

    // Filter by categories
    if (categories) {
      hotels = hotels.filter(hotel => categories.includes(hotel.category));
    }

    // Filter by guest capacity (check if any room can accommodate)
    if (guests) {
      const guestCount = parseInt(guests);
      hotels = hotels.filter(hotel =>
        hotel.rooms.some((room: any) => room.capacity >= guestCount)
      );
    }

    // Sort hotels (accept both DTO values and Portuguese UI labels)
    if (
      sortBy === 'preço: baixo a alto' ||
      sortBy === 'price-asc'
    ) {
      hotels.sort((a, b) => a.price - b.price);
    } else if (
      sortBy === 'price-desc'
    ) {
      hotels.sort((a, b) => b.price - a.price);
    } else if (
      sortBy === 'avaliação' ||
      sortBy === 'rating'
    ) {
      hotels.sort((a, b) => b.rating - a.rating);
    } else if (
      sortBy === 'distância' ||
      sortBy === 'distance'
    ) {
      hotels.sort((a, b) => {
        const distA = parseFloat(a.distance);
        const distB = parseFloat(b.distance);
        return distA - distB;
      });
    } else {
      hotels.sort((a, b) => b.rating - a.rating);
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const total = hotels.length;
    const totalPages = limitNum > 0 ? Math.ceil(total / limitNum) : 0;
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedHotels = hotels.slice(startIndex, endIndex);

    return {
      hotels: paginatedHotels.map(withPriceRange),
      meta: {
        total,
        page: pageNum,
        perPage: limitNum,
        totalPages,
      },
    };
  });

  // GET /api/destinations - Get popular destinations
  server.get('/destinations', (schema) => {
    const hotels = schema.all('hotel').models;

    // Group hotels by location and count
    const destinationsMap = new Map<string, { name: string; hotelCount: number; image: string }>();

    hotels.forEach(hotel => {
      const location = hotel.location;
      if (destinationsMap.has(location)) {
        const dest = destinationsMap.get(location)!;
        dest.hotelCount++;
      } else {
        destinationsMap.set(location, {
          name: location,
          hotelCount: 1,
          image: hotel.image,
        });
      }
    });

    const destinations = Array.from(destinationsMap.values())
      .sort((a, b) => b.hotelCount - a.hotelCount)
      .slice(0, 8); // Top 8 destinations

    return { destinations };
  });
}
