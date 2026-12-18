import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserRole } from '@generated/prisma/client';

/** Set by JwtStrategy.validate — role/hotelId are loaded from the database. */
export interface CurrentUserData {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  hotelId: number | null;
}

/**
 * Decorator to extract the current authenticated user from the request
 * Usage: @CurrentUser() user: CurrentUserData
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): CurrentUserData => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
