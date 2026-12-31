/** Поднимает демо-API и запускает рядом команду: node scripts/with-demo.ts next dev */
import { spawn } from 'node:child_process'

const API_URL = process.env.API_URL ?? `http://127.0.0.1:${process.env.DEMO_PORT ?? 4000}`
const env = { ...process.env, API_URL, REVALIDATE_SECRET: process.env.REVALIDATE_SECRET ?? 'demo-secret' }
const demo = spawn(process.execPath, ['demo/server.ts'], { stdio: 'inherit', env })

for (let i = 0; i < 50; i++) {
  if (await fetch(`${API_URL}/api/v1/site`).then((r) => r.ok, () => false)) break
  await new Promise((done) => setTimeout(done, 100))
}
const [command = 'next', ...args] = process.argv.slice(2)
const main = spawn(command, args, { stdio: 'inherit', env, shell: process.platform === 'win32' })
const stop = () => {
  main.kill()
  demo.kill()
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
main.on('exit', (code) => {
  demo.kill()
  process.exit(code ?? 0)
})
