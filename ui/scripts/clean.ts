/** Данные прошлой сборки могут быть старше API: собираем всегда по свежим */
import { rmSync } from 'node:fs'

rmSync('.next/cache/fetch-cache', { recursive: true, force: true })
