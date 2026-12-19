/**
 * The browser only talks to the dashboard's own origin: /api/* is proxied to the backend, so the
 * backend's HttpOnly, SameSite=Strict auth cookies are first-party. API_INTERNAL_URL is the backend
 * base URL as seen from the Next.js server (read at build time for rewrites).
 */
const API_INTERNAL_URL = (process.env.API_INTERNAL_URL || 'http://localhost:3000').replace(/\/+$/, '');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Self-contained server bundle for the Docker image (see Dockerfile); `next start` is unaffected.
  ...(process.env.NEXT_OUTPUT === 'standalone' && { output: 'standalone' }),
  // The repo root has its own lockfile; pin the dashboard as the workspace root.
  outputFileTracingRoot: __dirname,
  turbopack: {
    root: __dirname,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${API_INTERNAL_URL}/api/v1/:path*`,
      },
    ];
  },
};

module.exports = nextConfig;
