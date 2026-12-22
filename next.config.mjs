/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  env: {
    NEXT_PUBLIC_GEMINI_API_KEY_CONFIGURED: process.env.GEMINI_API_KEY ? 'true' : 'false',
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'hagaaty-pro.vercel.app',
          },
        ],
        destination: 'https://smm.hagaaty.pro/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
