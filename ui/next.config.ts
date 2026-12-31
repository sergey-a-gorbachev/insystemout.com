import type { NextConfig } from 'next'

const config: NextConfig = {
  // Готовая страница из кеша, личное подгружает браузер
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: true,
  // Косую черту и старые адреса проверяет proxy.ts одним ответом 301
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  images: { formats: ['image/avif', 'image/webp'], deviceSizes: [400, 640, 800, 1080, 1500, 1920], imageSizes: [64, 128, 256], qualities: [45, 60, 75], minimumCacheTTL: 2678400 },
}
export default config
