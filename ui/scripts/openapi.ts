/** Контракт Zod → openapi.json для разработчика Битрикса: npm run contract */
import { writeFileSync } from 'node:fs'
import { z } from 'zod'
import { ApiError, routes } from '../src/api/contract.ts'

type Entry = { body?: z.ZodType; response: z.ZodType }
const schema = (type: z.ZodType, io: 'input' | 'output') => {
  const { $schema: _, ...rest } = z.toJSONSchema(type, { io })
  return rest
}
const json = (type: z.ZodType, io: 'input' | 'output' = 'output') => ({ content: { 'application/json': { schema: schema(type, io) } } })
const QUERY: Record<string, string[]> = { 'GET /catalog': ['section', 'size', 'gender', 'type', 'method', 'level', 'sort'], 'GET /articles': ['section'], 'GET /checkout/options': ['country', 'delivery'] }

const paths: Record<string, Record<string, unknown>> = {}
for (const [route, { body, response }] of Object.entries<Entry>(routes)) {
  const [method = 'GET', path = ''] = route.split(' ')
  const names = [...path.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
  ;(paths[path] ??= {})[method.toLowerCase()] = {
    parameters: [
      { name: 'site', in: 'query', required: true, schema: { enum: ['ru', 'en'] } },
      ...names.map((name) => ({ name, in: 'path', required: true, schema: { type: 'string' } })),
      ...(QUERY[route] ?? []).map((name) => ({ name, in: 'query', schema: { type: 'string' } })),
    ],
    ...(body ? { requestBody: { required: true, ...json(body, 'input') } } : {}),
    responses: { 200: { description: 'OK', ...json(response) }, default: { description: 'Ошибка', ...json(ApiError) } },
  }
}
const document = { openapi: '3.1.0', info: { title: 'InSystemOut API', version: '1', description: 'Создан из src/api/contract.ts. Вручную не правим.' }, servers: [{ url: '/api/v1' }], paths }
writeFileSync(new URL('../openapi.json', import.meta.url), `${JSON.stringify(document, null, 1)}\n`)
console.log(`openapi.json: ${Object.keys(routes).length} маршрутов`)
