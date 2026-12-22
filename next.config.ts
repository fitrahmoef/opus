import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@libsql/client'],
  turbopack: { root: __dirname },
  experimental: {
    // Rekaman suara maksimal 2 MB dikirim bersama formulir kontribusi.
    serverActions: { bodySizeLimit: '3mb' },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
