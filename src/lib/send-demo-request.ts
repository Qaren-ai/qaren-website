import { JOBS } from '@/content/jobs'
import type { DemoRequest } from '@/lib/demo-request'

const TIMEOUT_MS = 10_000

export type SendResult = 'sent' | 'not_configured' | 'failed'

export async function sendDemoRequest(request: DemoRequest): Promise<SendResult> {
  const { RESEND_API_KEY: key, DEMO_REQUEST_FROM: from, DEMO_REQUEST_TO = '' } = process.env
  const to = DEMO_REQUEST_TO.split(',')
    .map((address) => address.trim())
    .filter(Boolean)
  if (!key || !from || !to.length) return 'not_configured'

  const jobs = JOBS.filter(({ id }) => request.jobs.includes(id)).map(({ name }) => name)

  try {
    const response = await fetch(process.env.RESEND_API_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to,
        reply_to: request.email,
        subject: `Demo request from ${request.firm}`,
        text: [
          `Name: ${request.name}`,
          `Email: ${request.email}`,
          `Firm: ${request.firm}`,
          `Jobs: ${jobs.join(', ') || 'None picked'}`,
          '',
          request.message || 'No message.',
        ].join('\n'),
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    return response.ok ? 'sent' : 'failed'
  } catch {
    return 'failed'
  }
}
