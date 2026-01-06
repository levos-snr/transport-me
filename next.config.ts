/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  experimental: {
    turbopackFileSystemCacheForDev: true,
},
  typescript: {
    ignoreBuildErrors: true,
  },
};

module.exports = nextConfig;
 