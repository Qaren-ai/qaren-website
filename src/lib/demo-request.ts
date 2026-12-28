import { z } from 'zod'
import { JOB_IDS } from '@/content/jobs'
import { type FieldErrors, MESSAGES } from '@/lib/demo-field'

const line = (max: number, missing: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(max, `Please keep this under ${max} characters`)
    .refine((value) => !/[\r\n]/.test(value), 'Please keep this on one line')

export const demoRequestSchema = z.object({
  name: line(120, MESSAGES.name),
  email: line(200, MESSAGES.email).pipe(z.email(MESSAGES.emailShape)),
  firm: line(160, MESSAGES.firm),
  message: z.string().trim().max(2000, 'Please keep this under 2000 characters').default(''),
  jobs: z.array(z.enum(JOB_IDS)).max(JOB_IDS.length).catch([]),
  website: z.string().max(500).default(''),
})

export type DemoRequest = z.infer<typeof demoRequestSchema>

export function fieldErrors(error: z.ZodError<DemoRequest>): FieldErrors {
  const errors: FieldErrors = {}
  for (const issue of error.issues) {
    const field = issue.path[0]
    if (field === 'name' || field === 'email' || field === 'firm' || field === 'message') {
      errors[field] ??= issue.message
    }
  }
  return errors
}
