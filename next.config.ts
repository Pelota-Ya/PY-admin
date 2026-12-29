import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // El workspace de arriba tiene su propio package-lock.json: la raíz de esta app es esta carpeta.
  outputFileTracingRoot: __dirname,
  // La imagen de Docker lleva solo lo que hace falta para correr.
  output: 'standalone',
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
