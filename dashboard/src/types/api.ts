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

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
/** The API contract uses lowercase values; raw Prisma rows may still use the enum names. */
export type PaymentMethod = 'card' | 'mobile-money' | 'CARD' | 'MOBILE_MONEY';

export interface BookingHotelSummary {
  id: number;
  name: string;
  location?: string;
  imageUrl?: string;
}

export interface BookingRoomSummary {
  id: number;
  type: string;
  price: number;
  capacity: number;
}

export interface BookingUserSummary {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
}

/** Booking as returned by GET /bookings (money fields already converted to numbers by the hooks). */
export interface Booking {
  id: number;
  userId: number;
  hotelId: number;
  roomId: number | null;
  confirmationCode: string | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string | null;
  guestEmail: string | null;
  guestPhone: string | null;
  subtotal: number;
  serviceFee: number;
  tax: number;
  totalPrice: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
  updatedAt: string;
  user?: BookingUserSummary;
  hotel?: BookingHotelSummary;
  room?: BookingRoomSummary | null;
}

export interface BookingStats {
  total: number;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  totalRevenue: number;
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

/** Normalised view of GET /dashboard/stats (the backend returns different shapes per role). */
export interface DashboardStats {
  totalRevenue: number;
  monthlyRevenue: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  cancelledBookings: number;
  activeBookings: number;
  averageRating: number | null;
  totalHotels: number | null;
  totalRooms: number | null;
}

export interface RevenueData {
  date: string;
  revenue: number;
  bookings: number;
}

export type RevenuePeriod = '7d' | '30d' | '90d' | '1y';

export interface RevenueResponse {
  period: RevenuePeriod;
  data: RevenueData[];
  totalRevenue: number;
  totalBookings: number;
}

export interface OccupancyResponse {
  hotelId: number;
  occupancyRate: number;
  totalRooms: number;
  currentMonth: { totalBookings: number };
}

export type AdminRole = Extract<UserRole, 'HOTEL_ADMIN' | 'SUPERUSER'>;

/** User row returned by /admin/admins. */
export interface AdminUser {
  id: number;
  email: string;
  name: string;
  phone: string | null;
  role: AdminRole;
  hotelId: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminDto {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: AdminRole;
  hotelId?: number;
}

export interface UpdateAdminDto {
  email?: string;
  name?: string;
  phone?: string;
  role?: AdminRole;
  hotelId?: number;
}

export interface UpdateProfileDto {
  name?: string;
  phone?: string;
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
}
