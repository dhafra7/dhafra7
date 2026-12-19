import type { NextConfig } from "next";

// The survey is its own Vercel project. This site serves it at /survey/ by proxying there.
const SURVEY_ORIGIN = "https://dhafra7-survey.vercel.app";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The survey loads its files relative to /survey/, so that trailing slash must survive.
  // middleware.ts adds it to a bare /survey.
  skipTrailingSlashRedirect: true,
  experimental: {
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  async rewrites() {
    return [
      { source: "/survey/", destination: `${SURVEY_ORIGIN}/survey/index.html` },
      { source: "/survey/:path+", destination: `${SURVEY_ORIGIN}/survey/:path+` },
    ];
  },
};

export default nextConfig;
