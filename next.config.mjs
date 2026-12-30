/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  serverExternalPackages: ['pino', 'pino-pretty'],
  allowedDevOrigins: [
    '192.168.1.26',
    'localhost',
    '127.0.0.1',
    '*.run.app',
    'ais-dev-6ue6uu5nt77f3gbp4wdqku-1064533866723.asia-northeast1.run.app',
    'ais-pre-6ue6uu5nt77f3gbp4wdqku-1064533866723.asia-northeast1.run.app',
  ],
  reactStrictMode: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/index.html',
        destination: '/',
      },
      {
        source: '/blog.html',
        destination: '/blog',
      },
      {
        source: '/profile.html',
        destination: '/profile',
      },
      {
        source: '/dashboard.html',
        destination: '/dashboard',
      },
      {
        source: '/admin.html',
        destination: '/admin',
      },
      {
        source: '/admin-login.html',
        destination: '/admin-login',
      },
    ];
  },
};

export default nextConfig;

