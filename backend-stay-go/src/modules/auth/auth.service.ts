import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '@modules/users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import { JwtPayload } from '@config/jwt/jwt.strategy';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create(dto);

    const tokens = await this.generateTokens(user.id, user.email, user.name, user.role, user.hotelId || undefined);

    return {
      user,
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);

    if (!user) {
      throw new UnauthorizedException('Email ou senha incorretos');
    }

    const isPasswordValid = await this.usersService.validatePassword(
      dto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email ou senha incorretos');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.name, user.role, user.hotelId || undefined);

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      ...tokens,
    };
  }

  async refreshToken(dto: RefreshDto) {
    try {
      // Verify refresh token
      const payload = this.jwtService.verify<JwtPayload>(dto.refreshToken);

      // Get user
      const user = await this.usersService.findById(payload.sub);

      // Generate new tokens
      const tokens = await this.generateTokens(user.id, user.email, user.name, user.role, user.hotelId || undefined);

      return {
        user,
        ...tokens,
      };
    } catch (error) {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }
  }

  async getUserProfile(userId: number) {
    return this.usersService.findById(userId);
  }

  async logout(userId: number): Promise<{ success: boolean }> {
    // In a production app, you would invalidate the refresh token in a database
    // For now, we'll just return success - the frontend will clear the token
    return { success: true };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    // Always return the same message for security (don't reveal if email exists)
    const user = await this.usersService.findByEmail(email);

    // In production, you would:
    // 1. Generate a reset token
    // 2. Save it to the database with expiration
    // 3. Send an email with the reset link

    // For MVP, we'll just return success
    // TODO: Implement actual email sending with reset token

    return {
      message: 'Se o email existir, você receberá instruções para redefinir sua senha',
    };
  }

  async resetPassword(resetToken: string, newPassword: string): Promise<{ message: string }> {
    // TODO: Implement actual password reset with token validation
    // For now, this is a placeholder

    // In production, you would:
    // 1. Verify the reset token from the database
    // 2. Check if it's not expired
    // 3. Check if it hasn't been used already
    // 4. Update the user's password
    // 5. Mark the token as used
    // 6. Invalidate all refresh tokens for the user

    throw new UnauthorizedException('Token de recuperação inválido ou expirado');
  }

  private async generateTokens(
    userId: number,
    email: string,
    name: string,
    role: string = 'USER',
    hotelId?: number,
  ): Promise<{ token: string; refreshToken: string; expiresAt: string }> {
    const payload: JwtPayload = {
      sub: userId,
      email,
      name,
      role: role as any,
      hotelId,
    };

    // Access token - expires in 15 minutes
    const token = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    // Refresh token - expires in 7 days
    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    // Calculate expiration time
    const expiresAt = new Date();
    expiresAt.setMinutes(expiresAt.getMinutes() + 15);
    const expiresAtIso = expiresAt.toISOString();

    return {
      token,
      refreshToken,
      expiresAt: expiresAtIso,
    };
  }
}
