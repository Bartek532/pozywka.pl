import pwa from "next-pwa";

const withPWA = pwa({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
});

/**
 * @type {import('next').NextConfig}
 **/
const nextConfig = {
  experimental: {
    esmExternals: "loose",
  },
  reactStrictMode: true,
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });

    return config;
  },
  images: {
    unoptimized: true,
    domains: ["admin.pozywka.pl"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.cdninstagram.com",
      },
    ],
  },
  // The pages-router `i18n` config is not supported by the App Router. With it
  // set, Next prefixes prerender cache keys with `/pl`, so `dynamicParams = false`
  // 404s every category page. Preserve the old `/pl` prefix as a rewrite.
  async rewrites() {
    return [
      { source: "/pl", destination: "/" },
      { source: "/pl/:path*", destination: "/:path*" },
    ];
  },
};

export default withPWA(nextConfig);
