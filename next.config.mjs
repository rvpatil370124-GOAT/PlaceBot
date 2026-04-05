/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['10.88.158.202', '127.0.0.1', 'localhost', '10.173.242.202'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
