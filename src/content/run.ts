export type RunStep =
  | { id: string; kind: 'auto'; label: string; detail: string }
  | { id: string; kind: 'decision'; label: string; detail: string; settled: string }

export const RUN_STEPS: readonly RunStep[] = [
  { id: 'received', kind: 'auto', label: 'Enquiry form received', detail: 'Jotform' },
  { id: 'conflicts', kind: 'auto', label: 'No conflict found', detail: 'Firm records and Clio' },
  { id: 'recommendation', kind: 'auto', label: 'Recommendation written', detail: 'AI model' },
  {
    id: 'enquiry',
    kind: 'decision',
    label: 'Take this client?',
    detail: 'Waiting for you',
    settled: 'You accepted',
  },
  { id: 'draft', kind: 'auto', label: 'Welcome email drafted', detail: 'AI model' },
  {
    id: 'email',
    kind: 'decision',
    label: 'Send this email?',
    detail: 'Waiting for you',
    settled: 'You approved',
  },
  { id: 'paid', kind: 'auto', label: 'Consultation fee paid', detail: 'Clio Payments' },
  { id: 'booked', kind: 'auto', label: 'Client picked a time', detail: 'Outlook calendar' },
  { id: 'matter', kind: 'auto', label: 'Matter opened', detail: 'Clio' },
  { id: 'folders', kind: 'auto', label: 'Folders created', detail: 'OneDrive' },
  { id: 'receipt', kind: 'auto', label: 'Receipt recorded', detail: 'QuickBooks' },
]

export const SAMPLE_EMAIL =
  'Hello Dana, thank you for writing to us. We can help with your separation. Please use your private link to pay the consultation fee and choose a time that suits you. Priya Nair'
