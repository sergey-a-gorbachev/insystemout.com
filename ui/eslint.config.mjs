import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

/** Слои зависят только от нижних: app → sections → features → ui. Данные приходят через api. */
const deny = (files, patterns, message, ignores = []) => ({ files, ignores, rules: { 'no-restricted-imports': ['error', { patterns: [{ group: patterns, message }] }] } })

const config = [
  { ignores: ['design/**', '.next/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**'] },
  ...next,
  ...typescript,
  { rules: { '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }] } },
  {
    files: ['src/**/*.tsx'],
    rules: { 'no-restricted-syntax': ['error', { selector: "JSXAttribute[name.name='style']", message: 'Оформление пишем в CSS. Число из данных передаём через vars() из ui/vars' }] },
  },
  deny(['src/ui/**'], ['@/api/*', '@/features/*', '@/sections/*', '@/app/*', '@/i18n/*', '@/config/*', '@/lib/*'], 'Компонент дизайн-системы получает всё через props'),
  deny(['src/features/**'], ['@/sections/*', '@/app/*', '@/features/*', '@/api/server', '@/api/queries'], 'Сценарий не зависит от страниц и других сценариев. Файлы своего сценария подключаем через ./'),
  deny(['src/sections/**'], ['@/app/*', '@/api/server', '@/api/queries', '@/api/browser'], 'Блок не ходит в API: данные загружает маршрут, действия выполняет features'),
  deny(['src/api/**', 'src/lib/**', 'src/seo/**'], ['@/app/*', '@/sections/*', '@/features/*'], 'Нижний слой не знает о верхних'),
  deny(['src/**'], ['**/demo/**'], 'Сайт не знает о демо-сервере, только об API_URL', ['src/ui/**', 'src/features/**', 'src/sections/**', 'src/api/**', 'src/lib/**', 'src/seo/**']),
]
export default config
