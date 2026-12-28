import { RUN_STEPS } from '@/content/run'

export interface RunState {
  position: number
  outcome: 'open' | 'declined' | 'done'
}

export type RunEvent =
  { type: 'tick' } | { type: 'approve' } | { type: 'decline' } | { type: 'restart' }

export const FIRST_DECISION = RUN_STEPS.findIndex((step) => step.kind === 'decision')

export const INITIAL_RUN: RunState = { position: FIRST_DECISION, outcome: 'open' }

export function runReducer(state: RunState, event: RunEvent): RunState {
  if (event.type === 'restart') return { position: 0, outcome: 'open' }

  const current = RUN_STEPS[state.position]
  if (state.outcome !== 'open' || !current) return state

  const next = state.position + 1
  const moved: RunState = { position: next, outcome: next === RUN_STEPS.length ? 'done' : 'open' }

  switch (event.type) {
    case 'tick':
      return current.kind === 'auto' ? moved : state
    case 'approve':
      return current.kind === 'decision' ? moved : state
    case 'decline':
      return current.id === 'enquiry' ? { ...state, outcome: 'declined' } : state
  }
}
