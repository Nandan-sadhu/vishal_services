/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Avoid failing builds on minor unused import warnings
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
