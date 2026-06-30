/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.webull.com" },
      { protocol: "https", hostname: "**.webullbroker.com" }
    ]
  }
};

export default nextConfig;
