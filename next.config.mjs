/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  // Send visitors and search engines from the old address to the domain. Photo links and the API keep working on both.
  async redirects() {
    const has = [{ type: "host", value: "layerxyz.vercel.app" }];
    return [
      { source: "/", has, destination: "https://layerxyz.in/", permanent: true },
      { source: "/:path((?!api/|photo/).+)", has, destination: "https://layerxyz.in/:path", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
