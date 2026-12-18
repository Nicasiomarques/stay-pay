import { ForbiddenException } from '@nestjs/common';
import { UserRole } from '@generated/prisma/client';
import { assertHotelAccess } from './hotel-access';

describe('assertHotelAccess', () => {
  it('allows a superuser on any hotel', () => {
    expect(() =>
      assertHotelAccess({ id: 1, role: UserRole.SUPERUSER, hotelId: null }, 7),
    ).not.toThrow();
  });

  it('allows a hotel admin on their own hotel', () => {
    expect(() =>
      assertHotelAccess({ id: 2, role: UserRole.HOTEL_ADMIN, hotelId: 7 }, 7),
    ).not.toThrow();
  });

  it('forbids a hotel admin on another hotel', () => {
    expect(() => assertHotelAccess({ id: 2, role: UserRole.HOTEL_ADMIN, hotelId: 7 }, 8)).toThrow(
      new ForbiddenException('Só pode gerir o seu próprio hotel'),
    );
  });

  it('forbids a hotel admin without a hotel', () => {
    expect(() =>
      assertHotelAccess({ id: 2, role: UserRole.HOTEL_ADMIN, hotelId: null }, 7),
    ).toThrow(ForbiddenException);
  });

  it('forbids regular users and missing users', () => {
    expect(() => assertHotelAccess({ id: 3, role: UserRole.USER, hotelId: 7 }, 7)).toThrow(
      ForbiddenException,
    );
    expect(() => assertHotelAccess(undefined, 7)).toThrow(ForbiddenException);
  });
});
