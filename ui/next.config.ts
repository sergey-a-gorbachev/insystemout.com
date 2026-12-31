import type { NextConfig } from 'next'

const config: NextConfig = {
  // Готовая страница из кеша, личное подгружает браузер
  cacheComponents: true,
  partialPrefetching: true,
  trailingSlash: true,
  // Косую черту и старые адреса проверяет proxy.ts одним ответом 301
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  // Без этого браузер перепроверяет шрифты при каждом переходе, а WebKit на перепроверке зависает и остаётся с запасным.
  // Кеш вечный: новому файлу шрифта нужно новое имя.
  headers: async () => [{ source: '/fonts/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }],
  images: { formats: ['image/avif', 'image/webp'], deviceSizes: [400, 640, 800, 1080, 1500, 1920], imageSizes: [64, 128, 256], qualities: [45, 60, 75], minimumCacheTTL: 2678400 },
}
export default config
