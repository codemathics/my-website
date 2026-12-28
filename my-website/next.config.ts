import type { NextConfig } from "next";

// source and deploy notes: github.com/codemathics/morphyn
const MORPHYN_APP = "https://morphyn-143645366553.us-central1.run.app";

const nextConfig: NextConfig = {
  // the preview is opened at 127.0.0.1 as well as localhost. next only allows
  // localhost by default, and blocks /_next on any other host, which leaves a
  // blank page after the server html arrives.
  allowedDevOrigins: ["127.0.0.1"],
  // pin the workspace root — a stray lockfile in a parent dir otherwise makes
  // turbopack infer the wrong root and fail to resolve tailwindcss.
  turbopack: {
    root: import.meta.dirname,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/**",
      },
    ],
  },
  webpack(config, { dev }) {
    if (dev) {
      // ignore legacy node_modules during file-watching
      const ignorePatterns = ["**/node_modules_old/**"];
      const existing = config.watchOptions?.ignored;

      const merged: string[] = [
        ...ignorePatterns,
        ...(typeof existing === "string" && existing.trim().length > 0
          ? [existing]
          : Array.isArray(existing)
            ? (existing.filter(
                (v): v is string => typeof v === "string" && v.trim().length > 0
              ) as string[])
            : []),
      ];

      config.watchOptions = { ...(config.watchOptions ?? {}), ignored: merged };
    }
    return config;
  },

  async rewrites() {
    // morphyn is its own app on cloud run, built to live under /morphyn. the
    // path is forwarded whole, and these have to win before the app router
    // 404s them.
    return {
      beforeFiles: [
        { source: "/morphyn", destination: `${MORPHYN_APP}/morphyn` },
        {
          source: "/morphyn/:path*",
          destination: `${MORPHYN_APP}/morphyn/:path*`,
        },
      ],
    };
  },

  async redirects() {
    return [
      {
        source: "/portfolio",
        destination:
          "https://glowing-bean-c67.notion.site/Clement-Hugbo-a776e38330ad40f684007bd25e97fa4e?source=copy_link",
        permanent: true,
      },
      {
        source: "/portfolio/:path*",
        destination:
          "https://glowing-bean-c67.notion.site/Clement-Hugbo-a776e38330ad40f684007bd25e97fa4e?source=copy_link/:path*",
        permanent: true,
      },
      // morphyn used to be a static copy under experiments
      {
        source: "/experiments/morphyn",
        destination: "/morphyn",
        permanent: true,
      },
      {
        source: "/experiments/morphyn/studio",
        destination: "/morphyn/studio",
        permanent: true,
      },
      // roles application redirect
      {
        source: "/apply",
        destination: "https://tally.so/r/meblrO",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
