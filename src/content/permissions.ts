export type Policy = 'ask' | 'automatic' | 'never'

export const POLICIES: readonly { id: Policy; label: string }[] = [
  { id: 'ask', label: 'Ask' },
  { id: 'automatic', label: 'Automatic' },
  { id: 'never', label: 'Never' },
]

export interface FirmAction {
  id: string
  name: string
  system: string
  allowed: readonly Policy[]
  start: Policy
  outcome: Record<Policy, string>
}

export const ACTIONS: readonly FirmAction[] = [
  {
    id: 'folder',
    name: 'Create a folder',
    system: 'OneDrive',
    allowed: ['ask', 'automatic', 'never'],
    start: 'automatic',
    outcome: {
      ask: 'Qaren shows the folder name and place, and waits for a yes.',
      automatic: 'Qaren creates the folder and carries on.',
      never: 'Qaren leaves folders alone and finishes the rest.',
    },
  },
  {
    id: 'matter',
    name: 'Open a matter',
    system: 'Clio',
    allowed: ['ask', 'automatic', 'never'],
    start: 'ask',
    outcome: {
      ask: 'Qaren shows every value it will write, and waits for a yes.',
      automatic: 'Qaren opens the matter and carries on.',
      never: 'Qaren opens no matters and finishes the rest.',
    },
  },
  {
    id: 'email',
    name: 'Send an email',
    system: 'Outlook',
    allowed: ['ask', 'never'],
    start: 'ask',
    outcome: {
      ask: 'A person reads the draft, changes it if they like, and sends it in their own name.',
      automatic: '',
      never: 'Qaren sends no email at all.',
    },
  },
  {
    id: 'delete',
    name: 'Delete anything',
    system: 'Any system',
    allowed: ['never'],
    start: 'never',
    outcome: {
      ask: '',
      automatic: '',
      never: 'Qaren cannot delete in any connected system. Nobody can switch this on.',
    },
  },
]
