import { beforeEach, describe, expect, it, vi } from 'vitest'

const VALID = { name: 'Sam Reed', email: 'sam@firm.test', firm: 'Reed Law', message: 'Intake' }

let post: (request: Request) => Promise<Response>
const resend = vi.fn<typeof fetch>()

const send = (body: unknown, headers: Record<string, string> = {}) =>
  post(
    new Request('http://localhost/api/demo-requests', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-real-ip': '192.0.2.1', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  )

const emailSent = () => JSON.parse(String(resend.mock.calls[0]?.[1]?.body))

beforeEach(async () => {
  vi.stubEnv('RESEND_API_KEY', 'key')
  vi.stubEnv('DEMO_REQUEST_FROM', 'website@example.test')
  vi.stubEnv('DEMO_REQUEST_TO', 'demos@example.test')
  resend.mockReset().mockResolvedValue(new Response('{}'))
  vi.stubGlobal('fetch', resend)
  vi.spyOn(process.stdout, 'write').mockReturnValue(true)
  // A fresh module has a fresh rate limiter.
  vi.resetModules()
  post = (await import('@/app/api/demo-requests/route')).POST
})

describe('POST /api/demo-requests', () => {
  it('names every field that is wrong and sends nothing', async () => {
    const response = await send({ name: ' ', email: 'sam@firm', firm: 'Reed Law' })
    expect(response.status).toBe(422)
    expect(Object.keys((await response.json()).fields).sort()).toEqual(['email', 'name'])
    expect(resend).not.toHaveBeenCalled()
  })

  it.each(['Reed Law\r\nBcc: x@evil.test', 'Reed\nLaw'])(
    'refuses a line break in a field that ends up in the subject: %j',
    async (firm) => {
      expect((await send({ ...VALID, firm })).status).toBe(422)
      expect(resend).not.toHaveBeenCalled()
    }
  )

  it.each(['not json', 'null', '[]'])('answers 422 to a body of %s', async (body) => {
    expect((await send(body)).status).toBe(422)
  })

  it('refuses a body over the cap even when its length header lies', async () => {
    const response = await send(
      { ...VALID, padding: 'x'.repeat(20_000) },
      { 'content-length': '10' }
    )
    expect(response.status).toBe(422)
    expect(resend).not.toHaveBeenCalled()
  })

  it('refuses a request from another website', async () => {
    expect((await send(VALID, { 'sec-fetch-site': 'cross-site' })).status).toBe(403)
    expect((await send(VALID, { 'content-type': 'text/plain' })).status).toBe(415)
  })

  it('tells a bot that filled the hidden field it worked, and sends nothing', async () => {
    expect((await send({ ...VALID, website: 'https://spam.test' })).status).toBe(200)
    expect(resend).not.toHaveBeenCalled()
  })

  it('limits one address without limiting another', async () => {
    const statuses = []
    for (let i = 0; i < 6; i++) statuses.push((await send(VALID)).status)
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429])
    expect((await send(VALID, { 'x-real-ip': '192.0.2.2' })).status).toBe(200)
  })

  it('sends replies to the visitor and never uses their address as the sender', async () => {
    await send(VALID)
    expect(emailSent()).toMatchObject({
      from: 'website@example.test',
      to: ['demos@example.test'],
      reply_to: 'sam@firm.test',
    })
  })

  it('sends one email to every address in the setting, however the commas are typed', async () => {
    vi.stubEnv('DEMO_REQUEST_TO', ' first@example.test,second@example.test , ')
    expect((await send(VALID)).status).toBe(200)
    expect(resend).toHaveBeenCalledTimes(1)
    expect(emailSent().to).toEqual(['first@example.test', 'second@example.test'])
  })

  it('keeps a request whose list of jobs it does not know', async () => {
    expect((await send({ ...VALID, jobs: ['renamed-since'] })).status).toBe(200)
    expect(emailSent().text).toContain('Jobs: None picked')
  })

  it.each([
    ['is not configured', () => vi.stubEnv('RESEND_API_KEY', '')],
    ['has no address to go to', () => vi.stubEnv('DEMO_REQUEST_TO', ' , ')],
    ['refuses the email', () => resend.mockResolvedValue(new Response('{}', { status: 422 }))],
    ['cannot be reached', () => resend.mockRejectedValue(new TypeError('fetch failed'))],
  ])('says so instead of losing the request when email %s', async (_, arrange) => {
    arrange()
    expect((await send(VALID)).status).toBe(503)
  })

  it('keeps the visitor out of the logs', async () => {
    const write = vi.spyOn(process.stdout, 'write').mockReturnValue(true)
    resend.mockResolvedValue(new Response('{}', { status: 500 }))
    await send(VALID)
    const logged = write.mock.calls.flat().join('')
    expect(logged).toContain('demo_request')
    expect(logged).not.toMatch(/Sam|firm\.test|Reed/)
  })
})
