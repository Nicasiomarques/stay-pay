import { Server, Response } from 'miragejs';
import type { AppRegistry } from '../server';

// Simple helper to generate tokens
function generateToken() {
  return `jwt_${Math.random().toString(36).substring(2)}${Date.now()}`;
}

/**
 * Helper function to check if a token is expired based on its expiration date
 * @param expiresAt - ISO 8601 date string of when the token expires
 * @returns true if token is expired, false otherwise
 */
function isTokenExpired(expiresAt: string): boolean {
  if (!expiresAt) return true;
  try {
    const expirationTime = new Date(expiresAt).getTime();
    return Date.now() >= expirationTime;
  } catch {
    return true;
  }
}

/**
 * Helper function to get the access token expiration from an auth token record
 * Uses a stored value or calculates based on when the token was issued
 */
function getAccessTokenExpiration(authToken: any): string {
  // If we have a stored access token expiration, use it
  if (authToken.accessTokenExpiresAt) {
    return authToken.accessTokenExpiresAt;
  }
  // Otherwise, assume access tokens expire 15 minutes after the refresh token was issued
  // This is a simplification for the mock server
  const refreshTokenTime = new Date(authToken.expiresAt).getTime() - (7 * 24 * 60 * 60 * 1000);
  return new Date(refreshTokenTime + 15 * 60 * 1000).toISOString();
}

/**
 * Middleware function to validate access token for protected routes
 * @param request - The request object from MirageJS
 * @param schema - The MirageJS schema
 * @returns The auth token if valid, null otherwise
 */
function validateAccessToken(request: any, schema: any) {
  const token = request.requestHeaders.authorization?.replace('Bearer ', '');

  if (!token) {
    return { valid: false, error: 'Token não fornecido' };
  }

  const authToken = schema.findBy('authToken', { token });
  if (!authToken) {
    return { valid: false, error: 'Token inválido' };
  }

  // Check if the access token is expired
  const accessTokenExpiresAt = getAccessTokenExpiration(authToken);
  if (isTokenExpired(accessTokenExpiresAt)) {
    return { valid: false, error: 'Token expirado', expired: true };
  }

  return { valid: true, authToken };
}

export function authRoutes(server: Server<AppRegistry>) {
  // POST /api/auth/register - Register new user
  server.post('/auth/register', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    const { name, email, phone, password } = attrs;

    // Validate required fields
    if (!name || !email || !phone || !password) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Todos os campos são obrigatórios' } }
      );
    }

    // Check if user already exists
    const existingUser = schema.findBy('user', { email });
    if (existingUser) {
      return new Response(
        409,
        {},
        { error: { code: 'USER_EXISTS', message: 'Email já está registrado' } }
      );
    }

    // Create new user
    const user = schema.create('user', {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      password, // In real app, this would be hashed
      avatar: null,
      createdAt: new Date().toISOString(),
      preferences: {
        language: 'pt',
        currency: 'AOA',
        notifications: true,
      },
    });

    // Create auth token
    const token = generateToken();
    const refreshToken = generateToken();

    // Set expiration: 15 minutes for access token, 7 days for refresh token
    const now = Date.now();
    const accessTokenExpiresAt = new Date(now + 15 * 60 * 1000).toISOString(); // 15 minutes
    const refreshTokenExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    const authToken = schema.create('authToken', {
      token,
      refreshToken,
      userId: user.id,
      expiresAt: refreshTokenExpiresAt,
      accessTokenExpiresAt,
    });

    return {
      userId: user.id,
      token,
      refreshToken,
      expiresAt: refreshTokenExpiresAt,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
      },
    };
  });

  // POST /api/auth/login - User login
  server.post('/auth/login', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    const { email, password } = attrs;

    if (!email || !password) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Email e senha são obrigatórios' } }
      );
    }

    // Find user
    const user = schema.findBy('user', { email });
    if (!user) {
      return new Response(
        401,
        {},
        { error: { code: 'INVALID_CREDENTIALS', message: 'Email ou senha incorretos' } }
      );
    }

    // Verify password (in real app, compare hashed passwords)
    if (user.password !== password) {
      return new Response(
        401,
        {},
        { error: { code: 'INVALID_CREDENTIALS', message: 'Email ou senha incorretos' } }
      );
    }

    // Create auth token
    const token = generateToken();
    const refreshToken = generateToken();

    // Set expiration: 15 minutes for access token, 7 days for refresh token
    const now = Date.now();
    const accessTokenExpiresAt = new Date(now + 15 * 60 * 1000).toISOString(); // 15 minutes
    const refreshTokenExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    schema.create('authToken', {
      token,
      refreshToken,
      userId: user.id,
      expiresAt: refreshTokenExpiresAt,
      accessTokenExpiresAt,
    });

    return {
      userId: user.id,
      token,
      refreshToken,
      expiresAt: refreshTokenExpiresAt,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
      },
    };
  });

  // POST /api/auth/logout - User logout
  server.post('/auth/logout', (schema, request) => {
    const validation = validateAccessToken(request, schema);

    if (!validation.valid) {
      const statusCode = validation.expired ? 401 : 401;
      return new Response(
        statusCode,
        {},
        { error: { code: validation.expired ? 'TOKEN_EXPIRED' : 'UNAUTHORIZED', message: validation.error } }
      );
    }

    // Find and delete token
    if (validation.authToken) {
      validation.authToken.destroy();
    }

    return { success: true };
  });

  // POST /api/auth/refresh - Refresh access token
  server.post('/auth/refresh', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    const { refreshToken: oldRefreshToken } = attrs;

    if (!oldRefreshToken) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Refresh token é obrigatório' } }
      );
    }

    // Find existing token
    const authToken = schema.findBy('authToken', { refreshToken: oldRefreshToken });
    if (!authToken) {
      return new Response(
        401,
        {},
        { error: { code: 'INVALID_TOKEN', message: 'Refresh token inválido' } }
      );
    }

    // Check if the refresh token is expired
    if (isTokenExpired(authToken.expiresAt)) {
      // Delete the expired token
      authToken.destroy();
      return new Response(
        401,
        {},
        { error: { code: 'REFRESH_TOKEN_EXPIRED', message: 'Refresh token expirado. Por favor, faça login novamente.' } }
      );
    }

    // Generate new tokens
    const newToken = generateToken();
    const newRefreshToken = generateToken();

    // Set expiration: 15 minutes for access token, 7 days for refresh token
    const now = Date.now();
    const accessTokenExpiresAt = new Date(now + 15 * 60 * 1000).toISOString(); // 15 minutes
    const refreshTokenExpiresAt = new Date(now + 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days

    authToken.update({
      token: newToken,
      refreshToken: newRefreshToken,
      expiresAt: refreshTokenExpiresAt,
      accessTokenExpiresAt,
    });

    return {
      token: newToken,
      refreshToken: newRefreshToken,
      expiresAt: refreshTokenExpiresAt,
    };
  });

  // POST /api/auth/forgot-password - Request password reset
  server.post('/auth/forgot-password', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    const { email } = attrs;

    if (!email) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Email é obrigatório' } }
      );
    }

    const user = schema.findBy('user', { email });

    // Always return success even if user doesn't exist (security best practice)
    return {
      success: true,
      message: 'Se o email existir, você receberá instruções para redefinir sua senha',
    };
  });

  // POST /api/auth/reset-password - Reset password with token
  server.post('/auth/reset-password', (schema, request) => {
    const attrs = JSON.parse(request.requestBody);
    const { token, newPassword } = attrs;

    if (!token || !newPassword) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Token e nova senha são obrigatórios' } }
      );
    }

    // In a real app, verify the reset token
    // For mock purposes, we'll just return success
    return { success: true };
  });
}
