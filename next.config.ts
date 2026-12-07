import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  ...(isGithubPages
    ? {
        output: "export",
        basePath: "/Website",
        trailingSlash: true,
        images: {
          unoptimized: true,
        },
      }
    : {
        images: {
          formats: ["image/webp", "image/avif"],
          remotePatterns: [
            {
              protocol: "https",
              hostname: "**.supabase.co",
            },
          ],
        },
        async rewrites() {
          return [
            {
              source: "/uploads/:filename",
              destination: "/api/uploads/:filename",
            },
          ];
        },
        async headers() {
          return [
            {
              source: "/images/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            {
              source: "/branding/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            {
              source: "/icons/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
