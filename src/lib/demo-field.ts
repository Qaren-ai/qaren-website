/** Kept apart from the schema so the browser gets these few lines and not the validation library. */
export type DemoField = 'name' | 'email' | 'firm' | 'message'
export type FieldErrors = Partial<Record<DemoField, string>>

export const MESSAGES = {
  name: 'Please enter your name',
  email: 'Please enter your email address',
  emailShape: 'Please enter a full email address, such as name@firm.ca',
  firm: 'Please enter the name of your firm',
} as const

/** Early advice while someone fills in the form. The server has the last word. */
export function checkField(field: DemoField, value: string): string | undefined {
  const text = value.trim()
  if (field === 'message') return undefined
  if (!text) return MESSAGES[field]
  if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) return MESSAGES.emailShape
  return undefined
}
