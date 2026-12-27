import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  output: "standalone",
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "DENY" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    },
  ],
  // Real 308 responses. A page level redirect behind loading.tsx streams as 200.
  redirects: async () => [
    { source: "/hakkinda", destination: "/hakkimizda", permanent: true },
    { source: "/collections", destination: "/aranjmanlar", permanent: true },
    { source: "/koleksiyonlar", destination: "/aranjmanlar", permanent: true },
    { source: "/arrangements", destination: "/aranjmanlar", permanent: true },
    { source: "/teslimat-ve-iade", destination: "/iade-ve-iptal-kosullari", permanent: true },
  ],
  images: {
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
  deploymentId: process.env.DEPLOYMENT_ID,
};

export default nextConfig;
