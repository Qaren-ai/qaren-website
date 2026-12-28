// Stands in for the Resend API. POST /emails stores an email, GET / lists them, and a firm
// called "Outage LLP" gets the error a real outage would give.
import { createServer } from 'node:http'

const emails = []

createServer(async (request, response) => {
  response.setHeader('Content-Type', 'application/json')
  if (request.method === 'GET') {
    response.end(JSON.stringify(emails))
    return
  }
  let body = ''
  for await (const chunk of request) body += chunk
  const email = JSON.parse(body)
  if (email.subject.includes('Outage LLP')) {
    response.statusCode = 500
    response.end('{}')
    return
  }
  emails.push({ ...email, authorization: request.headers.authorization })
  response.end(JSON.stringify({ id: String(emails.length) }))
}).listen(Number(process.env.INBOX_PORT), '0.0.0.0')
