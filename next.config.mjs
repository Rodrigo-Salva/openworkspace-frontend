/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Prevents double Yjs doc initialization in dev
  output: 'standalone',
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
