import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Reviews carry up to three photos, shrunk in the browser to about
      // 200–500KB each. The default 1MB would refuse some of them.
      bodySizeLimit: '4mb',
    },
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.supabase.co' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
    ],
    // WebP only: AVIF would double the variants made per photo, and the
    // Hobby plan allows 5,000 a month.
    formats: ['image/webp'],
    // Few widths, so each photo is resized only a few times.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256, 384],
    // High enough that fabric, prints and embroidery stay crisp: 85 for
    // browsing, 90 for the product photo customers zoom into.
    qualities: [85, 90],
    // Uploads get a new file name, so a cached size never goes stale.
    minimumCacheTTL: 60 * 60 * 24 * 31,
  },
  async redirects() {
    // The size chart was removed; old links and search results land in the shop.
    return [{ source: '/size-chart', destination: '/shop', permanent: true }];
  },
  // No script-src policy: GA, Turnstile and Cashfree load third-party scripts.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
