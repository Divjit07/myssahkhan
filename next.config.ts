import type { NextConfig } from "next";

const LEGACY_REDIRECTS = [
  "home",
  "about",
  "multimedia",
  "videos",
  "audios",
  "wallpapers",
  "photos",
  "shoot",
  "tour",
  "concert",
  "contact",
  "shop",
  "index",
];

const nextConfig: NextConfig = {
  images: {
    // Placeholder art is served as SVG until real client photography lands (PRD AS-3/AS-5).
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // YouTube's own thumbnail CDN — used as the Music-section thumbnail
    // whenever a real video ID is set, instead of the abstract placeholder.
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com" }],
  },
  async redirects() {
    return [
      ...LEGACY_REDIRECTS.map((slug) => ({
        source: `/${slug}.html`,
        destination: slug === "contact" || slug === "shop" ? "/booking" : "/",
        permanent: true,
      })),
      {
        source: "/index.html",
        destination: "/",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
