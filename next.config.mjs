/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lqy3lriiybxcejon.public.blob.vercel-storage.com",
      },
    ],
  },
}

export default nextConfig
