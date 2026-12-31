/** Поднимает демо-API и запускает рядом команду: node scripts/with-demo.ts next dev */
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { Site } from '../src/api/contract.ts'

const port = Number(process.env.DEMO_PORT ?? 4000)
let API_URL = process.env.API_URL

if (API_URL === undefined) {
  const { server } = await import('../demo/server.ts')
  API_URL = `http://127.0.0.1:${port}`
  let reused = false
  try {
    server.listen(port)
    await once(server, 'listening')
    API_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EADDRINUSE') throw error
    reused = true
  }

  // На macOS IPv4 и IPv6 могут слушать один порт. Проверяем адрес, которым воспользуется Next.js.
  const site = await fetch(`${API_URL}/api/v1/site?site=ru`, { signal: AbortSignal.timeout(2000) })
    .then((response) => response.ok ? response.json() : null)
    .catch(() => null)
  if (!Site.safeParse(site).success) {
    console.error(`API недоступен по адресу ${API_URL}. Укажите свободный DEMO_PORT или задайте API_URL.`)
    process.exit(1)
  }
  console.log(`${reused ? 'Используем работающий API' : 'Демо-API'}: ${API_URL}/api/v1`)
}

const env = { ...process.env, API_URL, REVALIDATE_SECRET: process.env.REVALIDATE_SECRET ?? 'demo-secret' }
const [command = 'next', ...args] = process.argv.slice(2)
const main = spawn(command, args, { stdio: 'inherit', env, shell: process.platform === 'win32' })
const stop = () => main.kill()
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
main.on('error', (error) => {
  console.error(error.message)
  process.exit(1)
})
main.on('exit', (code) => process.exit(code ?? 0))
