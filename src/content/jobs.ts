export const JOBS = [
  {
    id: 'enquiries',
    name: 'New enquiries',
    does: 'An enquiry form comes in. Qaren checks the name for conflicts and writes a recommendation.',
    who: 'Whoever decides on new clients',
    asks: 'Accept, decline or ask first',
  },
  {
    id: 'email',
    name: 'Client email',
    does: 'A client writes in. Qaren works out what they need and drafts the reply.',
    who: 'The lawyer on the matter',
    asks: 'Check it before it goes out',
  },
  {
    id: 'consultations',
    name: 'Consultations',
    does: 'The fee is paid. Qaren offers the free times and books the one the client picks.',
    who: 'The lawyer they will meet',
    asks: 'Approve the confirmation',
  },
  {
    id: 'notes',
    name: 'Meeting notes',
    does: 'The consultation ends. Qaren turns the transcript into notes and suggests what comes next.',
    who: 'The lawyer who was there',
    asks: 'Correct them before they are filed',
  },
  {
    id: 'retainers',
    name: 'Retainers',
    does: 'The client says yes. Qaren collects the missing details and fills in the retainer.',
    who: 'The responsible lawyer',
    asks: 'Read it before anyone signs',
  },
  {
    id: 'deposits',
    name: 'Deposits',
    does: 'A payment arrives. Qaren records it once, even if it is reported twice, and prepares the QuickBooks entry.',
    who: 'The responsible lawyer',
    asks: 'Sign the retainer',
  },
  {
    id: 'questions',
    name: 'Staff questions',
    does: 'Someone asks in Teams. Qaren answers from the matters that person is allowed to see.',
    who: 'The person who asked',
    asks: 'Confirm before anything changes',
  },
] as const

export type JobId = (typeof JOBS)[number]['id']

export const JOB_IDS = JOBS.map(({ id }) => id) as [JobId, ...JobId[]]
