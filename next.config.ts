import type { NextConfig } from "next"

import { blogRedirects } from "./src/lib/blog-redirects"

const nextConfig: NextConfig = {
  // CI packages a Node server; other deployment targets keep their default output.
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
  reactStrictMode: true,
  typedRoutes: true,
  transpilePackages: ["next-mdx-remote"],
  allowedDevOrigins: ["overme-home.localhost", "overme-home.local"],
  devIndicators: false,
  experimental: {
    globalNotFound: true,
    optimizePackageImports: ["@hugeicons/react", "@hugeicons/core-free-icons"],
  },
  images: {
    qualities: [75, 100],
  },
  compiler:
    process.env.NODE_ENV === "production"
      ? { removeConsole: { exclude: ["error"] } }
      : undefined,
  async redirects() {
    return [
      // Tag handlers use URLSearchParams to keep Unicode safe in Location.
      ...blogRedirects.filter((route) => !route.source.includes("/tags/")),
      {
        source: "/llms-full.txt",
        destination: "/llms.txt",
        permanent: true,
      },
      {
        source: "/:doc(awards|certifications|intellectual-property).md",
        destination: "/recognition.md",
        permanent: true,
      },
    ]
  },
  async rewrites() {
    return {
      // The markdown aliases and Accept-based negotiation also apply to SSG.
      beforeFiles: [
        // Preserve the old Chinese article alias without redirecting retired slugs.
        { source: "/blog/:slug.mdx", destination: "/blog-content/zh/:slug" },
        ...(["zh", "en"] as const).flatMap((locale) => {
          const prefix = locale === "en" ? "/en" : ""
          const markdown = [
            {
              type: "header" as const,
              key: "accept",
              value: "(?<accept>.*text/markdown.*)",
            },
          ]
          return [
            {
              source: `${prefix}/blog/:slug.md`,
              destination: `/blog-content/${locale}/:slug`,
            },
            {
              source: `${prefix}/blog/:slug`,
              destination: `/blog-content/${locale}/:slug`,
              has: markdown,
            },
            { source: `${prefix}/index.md`, destination: `${prefix}/llms.txt` },
            {
              source: prefix || "/",
              destination: `${prefix}/llms.txt`,
              has: markdown,
            },
          ]
        }),
      ],
      afterFiles: [{ source: "/rss", destination: "/blog/rss" }],
    }
  },
}

export default nextConfig
