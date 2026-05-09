/**
 * Domain types for Special Offers
 * These are the clean types used in the UI components
 */

export interface Offer {
  id: number;
  hotelId: number;
  title: string;
  description: string;
  discountPercent: number;
  originalPrice: number;
  discountedPrice: number;
  image: string;
  hotelName: string;
  hotelLocation: string;
  services: string[];
  servicePrices: number[];
}