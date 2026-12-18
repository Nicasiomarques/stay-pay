import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService, AuthTokens } from './auth.service';
import { PasswordResetService } from './password-reset.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { RefreshDto } from './dto/refresh.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { LogoutDto } from './dto/logout.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '@config/jwt/optional-jwt-auth.guard';
import { CurrentUser } from '@common/decorators/current-user.decorator';
import {
  REFRESH_TOKEN_COOKIE,
  clearAuthCookies,
  isDashboardClient,
  readAuthCookie,
  setAuthCookies,
} from '@config/jwt/auth-cookies';
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_MS } from './utils/token.utils';
import { refreshTokenTracker } from './utils/refresh-throttle';

/** Stricter limit for credential endpoints: 10 requests/min per IP. */
// 10/min/IP: Angolan mobile carriers put many users behind shared IPs (CGNAT), 5 was too tight.
const AUTH_THROTTLE = { default: { limit: 10, ttl: 60_000 } };
/** Refresh: 10/min per refresh token (not per IP, see refreshTokenTracker). */
const REFRESH_THROTTLE = { default: { ...AUTH_THROTTLE.default, getTracker: refreshTokenTracker } };

const COOKIE_TTL = { accessMs: ACCESS_TOKEN_TTL_SECONDS * 1000, refreshMs: REFRESH_TOKEN_TTL_MS };

const DashboardHeader = () =>
  ApiHeader({
    name: 'X-Client',
    required: false,
    description: '`dashboard`: tokens are set as HttpOnly cookies and left out of the body',
  });

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly passwordReset: PasswordResetService,
  ) {}

  /**
   * Dashboard requests (`X-Client: dashboard`) get the tokens as HttpOnly cookies and only
   * `{ user, expiresAt }` in the body, so a script on the page can never read a token.
   */
  private respond<T extends AuthTokens>(req: Request, res: Response, result: T) {
    if (!isDashboardClient(req)) return result;
    setAuthCookies(req, res, result, COOKIE_TTL);
    const { token: _token, refreshToken: _refresh, ...rest } = result;
    return rest;
  }

  @Post('register')
  @Throttle(AUTH_THROTTLE)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Throttle(AUTH_THROTTLE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({
    status: 200,
    description: 'User successfully logged in',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  @DashboardHeader()
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.respond(req, res, await this.authService.login(dto));
  }

  @Post('refresh')
  @Throttle(REFRESH_THROTTLE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Token successfully refreshed',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid, expired or reused refresh token (reuse revokes all sessions)',
  })
  @DashboardHeader()
  async refresh(
    @Body() dto: RefreshDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = dto.refreshToken ?? readAuthCookie(req, REFRESH_TOKEN_COOKIE);
    if (!refreshToken) throw new UnauthorizedException('Refresh token é obrigatório');
    try {
      return this.respond(req, res, await this.authService.refreshToken({ refreshToken }));
    } catch (error) {
      if (isDashboardClient(req)) clearAuthCookies(req, res);
      throw error;
    }
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  async getProfile(@CurrentUser() user: { id: number; email: string; name: string }) {
    return this.authService.getUserProfile(user.id);
  }

  @Post('logout')
  @Throttle(AUTH_THROTTLE)
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary:
      'Logout: revoke the given refresh token (no access token needed, so an expired session can still ' +
      'log out), or every token of the user when omitted (access token required)',
  })
  @ApiResponse({
    status: 204,
    description: 'User successfully logged out',
  })
  @ApiResponse({
    status: 401,
    description: 'No refresh token and no valid access token',
  })
  @DashboardHeader()
  async logout(
    @CurrentUser() user: { id: number } | null,
    @Body() dto: LogoutDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    const dashboard = isDashboardClient(req);
    const refreshToken = dto.refreshToken ?? readAuthCookie(req, REFRESH_TOKEN_COOKIE) ?? undefined;
    if (dashboard) clearAuthCookies(req, res);
    await this.authService.logout(user?.id ?? null, refreshToken);
  }

  @Post('forgot-password')
  @Throttle(AUTH_THROTTLE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Email a 6-digit password reset code (valid 15 min)' })
  @ApiResponse({
    status: 200,
    description: 'Always the same message, whether or not the email exists',
  })
  @ApiResponse({
    status: 400,
    description: 'Validation error',
  })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.passwordReset.requestReset(dto.email);
  }

  @Post('reset-password')
  @Throttle(AUTH_THROTTLE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary:
      'Reset the password with the emailed code (max 5 attempts per code); revokes all sessions',
  })
  @ApiResponse({
    status: 200,
    description: 'Password successfully reset',
  })
  @ApiResponse({
    status: 400,
    description:
      'Código inválido ou expirado (wrong, expired, used or burned code), or validation error',
  })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.passwordReset.resetPassword(dto.email, dto.code, dto.newPassword);
  }
}
