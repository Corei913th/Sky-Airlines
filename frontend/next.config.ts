import path from 'node:path';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const STANDALONE = 'standalone';

const nextConfig: NextConfig = {
  // Only for the Docker image: the standalone output needs symlinks, which Windows may refuse.
  output: process.env.NEXT_OUTPUT === STANDALONE ? STANDALONE : undefined,
  outputFileTracingRoot: path.join(__dirname, '..'),
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
    formats: ['image/avif', 'image/webp'],
    // One day: a photo replaced under the same name reaches everyone by the next day.
    minimumCacheTTL: 86_400,
  },
};

export default createNextIntlPlugin('./i18n/request.ts')(nextConfig);
