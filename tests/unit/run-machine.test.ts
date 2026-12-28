import { describe, expect, it } from 'vitest'
import { RUN_STEPS } from '@/content/run'
import { INITIAL_RUN, runReducer, type RunState } from '@/lib/run-machine'

const tickUntilStuck = (state: RunState): RunState => {
  const next = runReducer(state, { type: 'tick' })
  return next === state ? state : tickUntilStuck(next)
}

const stepAt = (state: RunState) => RUN_STEPS[state.position]?.id

describe('the sample run', () => {
  it('never passes a decision by itself', () => {
    const start = runReducer(INITIAL_RUN, { type: 'restart' })
    const atEnquiry = tickUntilStuck(start)
    expect(stepAt(atEnquiry)).toBe('enquiry')

    const atEmail = tickUntilStuck(runReducer(atEnquiry, { type: 'approve' }))
    expect(stepAt(atEmail)).toBe('email')
  })

  it('finishes only after both decisions', () => {
    const atEmail = tickUntilStuck(runReducer(INITIAL_RUN, { type: 'approve' }))
    expect(atEmail.outcome).toBe('open')
    const end = tickUntilStuck(runReducer(atEmail, { type: 'approve' }))
    expect(end).toEqual({ position: RUN_STEPS.length, outcome: 'done' })
  })

  it('stops for good when the enquiry is declined', () => {
    const declined = runReducer(INITIAL_RUN, { type: 'decline' })
    expect(declined.outcome).toBe('declined')
    expect(tickUntilStuck(declined)).toBe(declined)
    expect(runReducer(declined, { type: 'approve' })).toBe(declined)
  })

  it('ignores a second click on approve while Qaren works', () => {
    const working = runReducer(INITIAL_RUN, { type: 'approve' })
    expect(runReducer(working, { type: 'approve' })).toBe(working)
  })
})
