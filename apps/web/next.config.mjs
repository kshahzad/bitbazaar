/** @type {import('next').NextConfig} */
const nextConfig = {
  // Compile our TS workspace packages from source.
  transpilePackages: ["@bidbazaar/core", "@bidbazaar/db"],
  // Keep native/heavy deps out of the server bundle.
  serverExternalPackages: ["tesseract.js", "@prisma/client", "prisma"],
  eslint: { ignoreDuringBuilds: true },
  webpack: (config) => {
    // Our ESM workspace packages use NodeNext-style ".js" import specifiers
    // that point at ".ts" sources. Teach webpack to resolve them.
    config.resolve.extensionAlias = {
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ".mjs": [".mts", ".mjs"],
    };
    return config;
  },
};

export default nextConfig;
