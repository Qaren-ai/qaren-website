export const INBOX_PORT = 3499

export interface DeliveredEmail {
  authorization: string
  from: string
  to: string[]
  reply_to: string
  subject: string
  text: string
}

/** Emails the site handed to the stand in for Resend, picked out by the visitor's address. */
export async function emailsFrom(address: string): Promise<DeliveredEmail[]> {
  const response = await fetch(`http://127.0.0.1:${INBOX_PORT}/`)
  const emails = (await response.json()) as DeliveredEmail[]
  return emails.filter((email) => email.reply_to === address)
}
