import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class HotelAdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      return false;
    }

    // Superuser can access everything
    if (user.role === UserRole.SUPERUSER) {
      return true;
    }

    // Hotel admin can only access their hotel
    if (user.role === UserRole.HOTEL_ADMIN) {
      const hotelId = this.extractHotelId(request, context);
      if (hotelId && user.hotelId !== hotelId) {
        throw new ForbiddenException('You can only manage your own hotel');
      }
      return true;
    }

    return false;
  }

  private extractHotelId(request: any, context: ExecutionContext): number | null {
    // Try to get hotelId from params
    if (request.params?.id) {
      const id = parseInt(request.params.id);
      if (!isNaN(id)) return id;
    }
    if (request.params?.hotelId) {
      const id = parseInt(request.params.hotelId);
      if (!isNaN(id)) return id;
    }
    if (request.params?.roomId) {
      const id = parseInt(request.params.roomId);
      if (!isNaN(id)) return id;
    }
    // Try to get hotelId from body
    if (request.body?.hotelId) {
      const id = parseInt(request.body.hotelId);
      if (!isNaN(id)) return id;
    }

    return null;
  }
}
