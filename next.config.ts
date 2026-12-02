import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Development logs print server-action arguments. Off, so a CSV preview is not written to the terminal.
  logging: {
    serverFunctions: false,
  },
  experimental: {
    // Default body limit is 1 MB. 6 MB leaves room for the form overhead around a 5 MB CSV.
    serverActions: {
      bodySizeLimit: "6mb",
    },
  },
  turbopack: {
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
