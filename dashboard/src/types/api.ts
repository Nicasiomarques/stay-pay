export type UserRole = 'USER' | 'HOTEL_ADMIN' | 'SUPERUSER';

export interface User {
  id: number;
  email: string;
  name: string;
  avatar: string | null;
  phone: string | null;
  role: UserRole;
  hotelId: number | null;
  preferences: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

export interface Hotel {
  id: number;
  name: string;
  location: string;
  rating: number;
  averageRating: number | null;
  reviews: number;
  price: number;
  minPrice: number;
  maxPrice: number;
  distance: number | null;
  image: string;
  description: string;
  amenities: string[];
  images: string[];
  rooms: Room[];
  categories: string[];
  category: string;
  pensaoDetails?: {
    hourlyPrices: Array<{ duration: number; price: number }>;
    privacyFeatures: string[];
    roomTheme?: string;
    pensaoAmenities: string[];
    availability: string;
  };
  bundle?: {
    id?: number;
    title: string;
    description?: string;
    services: string[];
    originalPrice: number;
    discountedPrice: number;
    discountPercent: number;
  };
  createdAt?: string;
  isActive?: boolean;
  productServices?: ProductService[];
  offers?: Offer[];
}

export interface ProductService {
  id: number;
  name: string;
  icon?: string;
  imageUrl?: string;
}

export interface Offer {
  id: number;
  title: string;
  description?: string;
  originalPrice: number;
  discountValue: number;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountPercent: number;
  finalPrice: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  services: { name: string; price: number }[];
  roomIds?: number[];
}

export interface HotelListResponse {
  hotels: Hotel[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    totalPages: number;
  };
}

export interface HotelDetailResponse {
  hotel: Hotel;
}

export interface Room {
  id: number;
  hotelId: number;
  type: string;
  price: number;
  capacity: number;
}

export interface Booking {
  id: number;
  userId: number;
  hotelId: number;
  roomId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  totalPrice: number;
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
  createdAt: string;
  updatedAt: string;
  user?: User;
  hotel?: Hotel;
  room?: Room;
}

export interface Staff {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  position: string;
  isActive: boolean;
  hotelId: number;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalBookings: number;
  occupancyRate: number;
  activeGuests: number;
  pendingBookings: number;
  cancelledBookings: number;
  averageRating: number;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export interface CreateAdminDto {
  email: string;
  password: string;
  name: string;
  hotelId: number;
}

export interface UpdateAdminDto {
  name?: string;
  hotelId?: number;
}

export interface CreateStaffDto {
  name: string;
  email: string;
  phone?: string;
  position: string;
  hotelId: number;
}

export interface UpdateStaffDto {
  name?: string;
  email?: string;
  phone?: string;
  position?: string;
  isActive?: boolean;
}

export interface HotelFormData {
  name?: string;
  description?: string;
  location?: string;
  categories: string[];
  image: string;
  images: string[];
  offers: Offer[];
  amenities?: string[];
  rating?: number;
}
