import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// In development the API is reached through this app, so it needs no CORS entry. In production Caddy does it.
const API_URL = process.env.API_PROXY_URL ?? 'http://localhost:5000';

const nextConfig: NextConfig = {
  // Only for the Docker image: the standalone output needs symlinks, which Windows may refuse.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  outputFileTracingRoot: path.join(__dirname, '..'),
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') return [];
    return [{ source: '/api/v1/:path*', destination: `${API_URL}/api/v1/:path*` }];
  },
};

export default createNextIntlPlugin('./i18n/request.ts')(nextConfig);
