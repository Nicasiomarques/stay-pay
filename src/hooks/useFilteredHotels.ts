/**
 * useFilteredHotels Hook
 * Applies filters to hotel list
 */

import { useMemo } from 'react';
import { FilterState } from '@/types/filters';
import { Hotel } from '@/types/hotel';

export function useFilteredHotels(hotels: Hotel[], filters: FilterState) {
  return useMemo(() => {
    let result = [...hotels];

    // Check if pensão filter is selected
    const isPensaoSelected = filters.propertyTypes.includes('pensao');

    // Apply property type filter first (including pensão)
    if (filters.propertyTypes.length > 0) {
      result = result.filter(hotel => {
        return filters.propertyTypes.some(type => {
          // Pensão filter - check category directly
          if (type === 'pensao') return hotel.category === 'pensao';

          // For other types, exclude pensões
          if (hotel.category === 'pensao') return false;

          // Map property types based on hotel characteristics
          if (type === 'luxury') return hotel.price >= 300000 || hotel.category === 'luxury';
          if (type === 'resort') return hotel.category === 'resort' || hotel.amenities?.some(a =>
            a.toLowerCase().includes('pool') ||
            a.toLowerCase().includes('beach') ||
            a.toLowerCase().includes('spa')
          );
          if (type === 'business') return hotel.category === 'business' || hotel.amenities?.some(a =>
            a.toLowerCase().includes('wifi') ||
            a.toLowerCase().includes('meeting')
          );
          if (type === 'budget') return hotel.category === 'budget' || hotel.price < 150000;
          if (type === 'boutique') return hotel.category === 'boutique' || (hotel.price >= 150000 && hotel.price < 300000);
          return true;
        });
      });
    }

    // Apply pensão-specific filters if pensão is selected
    if (isPensaoSelected && filters.pensaoFilters) {
      const pensaoFilters = filters.pensaoFilters;

      // Filter by duration availability
      if (pensaoFilters.duration) {
        result = result.filter(hotel => {
          if (hotel.category !== 'pensao' || !hotel.pensaoDetails) return false;
          return hotel.pensaoDetails.hourlyPrices.some(
            hp => hp.duration === pensaoFilters.duration
          );
        });
      }

      // Filter by privacy features (must have ALL selected)
      if (pensaoFilters.privacyOptions.length > 0) {
        result = result.filter(hotel => {
          if (hotel.category !== 'pensao' || !hotel.pensaoDetails) return false;
          return pensaoFilters.privacyOptions.every(option =>
            hotel.pensaoDetails!.privacyFeatures.includes(option)
          );
        });
      }

      // Filter by pensão amenities (must have ALL selected)
      if (pensaoFilters.amenities.length > 0) {
        result = result.filter(hotel => {
          if (hotel.category !== 'pensao' || !hotel.pensaoDetails) return false;
          return pensaoFilters.amenities.every(amenity =>
            hotel.pensaoDetails!.pensaoAmenities.includes(amenity)
          );
        });
      }

      // Filter by room theme
      if (pensaoFilters.roomTheme) {
        result = result.filter(hotel => {
          if (hotel.category !== 'pensao' || !hotel.pensaoDetails) return false;
          return hotel.pensaoDetails.roomTheme === pensaoFilters.roomTheme;
        });
      }

      // Filter by availability
      if (pensaoFilters.availability) {
        result = result.filter(hotel => {
          if (hotel.category !== 'pensao' || !hotel.pensaoDetails) return false;
          return hotel.pensaoDetails.availability === pensaoFilters.availability;
        });
      }
    }

    // Apply price range filter (skip for pensões as they use hourly pricing)
    // Price range values are in thousands (e.g., 20 = 20,000 Kz)
    if (!isPensaoSelected) {
      const minPrice = filters.priceRange[0] * 1000;
      const maxPrice = filters.priceRange[1] * 1000;
      result = result.filter(hotel => {
        return hotel.price >= minPrice && hotel.price <= maxPrice;
      });
    }

    // Apply amenities filter (hotel must have ALL selected amenities)
    // Skip for pensões as they have their own amenities filter
    if (filters.amenities.length > 0 && !isPensaoSelected) {
      result = result.filter(hotel => {
        return filters.amenities.every(amenity => {
          return hotel.amenities?.some(hotelAmenity =>
            hotelAmenity.toLowerCase().includes(amenity.toLowerCase()) ||
            amenity.toLowerCase().includes(hotelAmenity.toLowerCase())
          );
        });
      });
    }

    // Apply rating filter
    if (filters.minRating > 0) {
      result = result.filter(hotel => hotel.rating >= filters.minRating);
    }

    // Apply guest capacity filter (skip for pensões)
    if (filters.guestCapacity && !isPensaoSelected) {
      result = result.filter(hotel => {
        if (!hotel.rooms || hotel.rooms.length === 0) return true;
        return hotel.rooms.some(room => room.capacity >= filters.guestCapacity!);
      });
    }

    // Work-friendly filter (skip for pensões)
    if (filters.workFriendly && !isPensaoSelected) {
      result = result.filter(hotel => {
        return hotel.amenities?.some(a =>
          a.toLowerCase().includes('wifi') ||
          a.toLowerCase().includes('business') ||
          a.toLowerCase().includes('meeting')
        );
      });
    }

    return result;
  }, [hotels, filters]);
}
