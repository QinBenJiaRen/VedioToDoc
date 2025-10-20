/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  skipTrailingSlashRedirect: true,
  distDir: 'dist',
  images: {
    unoptimized: true
  },
  assetPrefix: process.env.NODE_ENV === 'production' ? '.' : '',
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // 确保浏览器环境下不会尝试访问Node.js模块
      config.resolve.fallback = {
        fs: false,
        net: false,
        tls: false,
        crypto: false,
      }
    }
    return config
  },
  // 针对浏览器插件的特殊配置
  experimental: {
    esmExternals: false
  }
}

module.exports = nextConfig