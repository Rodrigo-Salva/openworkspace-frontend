/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Prevents double Yjs doc initialization in dev
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
