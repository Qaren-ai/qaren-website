import { demoRequestSchema, fieldErrors } from '@/lib/demo-request'
import { log } from '@/lib/log'
import { createRateLimiter } from '@/lib/rate-limit'
import { sendDemoRequest } from '@/lib/send-demo-request'

const MAX_BODY_BYTES = 10_000

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60_000, maxKeys: 5_000 })

const reply = (status: number, body: Record<string, unknown>) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Nginx overwrites X-Real-IP with the address it saw, and nothing else can reach this port. */
const clientAddress = (request: Request) => request.headers.get('x-real-ip') ?? 'unknown'

async function readJson(request: Request): Promise<unknown> {
  const body = await request.text()
  if (body.length > MAX_BODY_BYTES) return undefined
  try {
    return JSON.parse(body)
  } catch {
    return undefined
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') return reply(403, { error: 'origin' })
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    return reply(415, { error: 'content_type' })
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return reply(413, { error: 'too_large' })
  }

  const parsed = demoRequestSchema.safeParse(await readJson(request))
  if (!parsed.success) return reply(422, { error: 'invalid', fields: fieldErrors(parsed.error) })

  // People cannot see this field. Answer as usual so a bot learns nothing.
  if (parsed.data.website) {
    log('info', 'demo_request_spam')
    return reply(200, { ok: true })
  }

  if (!limiter.allow(clientAddress(request))) {
    log('warn', 'demo_request_limited')
    return reply(429, { error: 'limited' })
  }

  const result = await sendDemoRequest(parsed.data)
  log(result === 'sent' ? 'info' : 'error', 'demo_request', { result })
  return result === 'sent' ? reply(200, { ok: true }) : reply(503, { error: 'unavailable' })
}
