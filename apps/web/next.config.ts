import { existsSync } from 'node:fs';
import path from 'node:path';

import type { NextConfig } from "next";

// Khi build deploy, ban web cua app Expo duoc copy vao public/ (xem scripts/copy-mobile-web.mjs).
// Luc do "/" va cac route nhu /today, /verify-email phai tro toi file HTML tuong ung.
const hasBundledMobileWeb = existsSync(path.join(process.cwd(), 'public', 'index.html'));

const nextConfig: NextConfig = {
  transpilePackages: ["@fittrack/api", "@fittrack/design-tokens", "@fittrack/shared"],
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          // camera=(self): ban web can camera cho man quet ma vach; van chan iframe/origin khac.
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=(), geolocation=()' },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          ...(process.env.NODE_ENV === 'production' ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
        ],
      },
      {
        source: '/_expo/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ];
  },
  async rewrites() {
    if (!hasBundledMobileWeb) return [];
    return {
      beforeFiles: [{ source: '/', destination: '/index.html' }],
      afterFiles: [],
      // Chi chay khi k co page/API/file tinh nao khop: /today -> /today.html.
      fallback: [{ source: '/:path((?!api/|_next/|_expo/|assets/)[^.]+)', destination: '/:path.html' }],
    };
  },
};

export default nextConfig;
