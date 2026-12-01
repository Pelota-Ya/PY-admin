import type { NextConfig } from 'next';

// Los datos de ejemplo nunca pueden llegar a un deploy (producción ni previews de Vercel).
if (process.env.NEXT_PUBLIC_API_MOCKS === 'true' && process.env.VERCEL_ENV) {
  throw new Error('NEXT_PUBLIC_API_MOCKS=true no está permitido en un deploy. Sacalo de las variables de Vercel.');
}

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'no-referrer' },
        ],
      },
    ];
  },
};

export default nextConfig;
