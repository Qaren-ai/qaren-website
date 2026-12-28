import { expect, it } from 'vitest'
import { ACTIONS, POLICIES } from '@/content/permissions'

it('explains every choice a visitor can make, and starts on one that is allowed', () => {
  for (const action of ACTIONS) {
    expect(action.allowed).toContain(action.start)
    for (const { id } of POLICIES) {
      expect(Boolean(action.outcome[id]), `${action.id} ${id}`).toBe(action.allowed.includes(id))
    }
  }
})
