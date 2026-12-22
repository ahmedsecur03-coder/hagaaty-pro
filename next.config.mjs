/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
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
