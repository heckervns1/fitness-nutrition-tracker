import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@fittrack/api", "@fittrack/design-tokens", "@fittrack/shared"],
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      ],
    }];
  },
};

export default nextConfig;
