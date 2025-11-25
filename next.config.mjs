/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    // Allow remote images from foodandwine.com for menu item image URLs.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'www.foodandwine.com',
      },
      {
        protocol: 'https',
        hostname: 'foodandwine.com',
      },
    ],
    // Keep unoptimized if intentional for CMS environment (can remove later for optimization/CDN).
    unoptimized: true,
  },
}

export default nextConfig
