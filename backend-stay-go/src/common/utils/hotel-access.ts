import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@generated/prisma/client';

export interface HotelScopedUser {
  id: number;
  role: UserRole | string;
  hotelId?: number | null;
}

/**
 * Throws 403 unless the user may manage the given hotel.
 * SUPERUSER: any hotel. HOTEL_ADMIN: only their own hotel. Anyone else: never.
 */
export function assertHotelAccess(user: HotelScopedUser | undefined, hotelId: number): void {
  if (!user) {
    throw new ForbiddenException('Sem permissão');
  }
  if (user.role === UserRole.SUPERUSER) {
    return;
  }
  if (user.role === UserRole.HOTEL_ADMIN && user.hotelId != null && user.hotelId === hotelId) {
    return;
  }
  throw new ForbiddenException('Só pode gerir o seu próprio hotel');
}
