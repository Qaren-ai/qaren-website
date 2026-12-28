'use client'

import { createContext, type ReactNode, useContext, useState } from 'react'
import type { JobId } from '@/content/jobs'

interface JobPicks {
  picks: readonly JobId[]
  toggle: (id: JobId) => void
}

const Context = createContext<JobPicks>({ picks: [], toggle: () => {} })

/** The jobs a visitor picks on the board are the ones ticked in the demo form, and the reverse. */
export function JobPicksProvider({ children }: { children: ReactNode }) {
  const [picks, setPicks] = useState<readonly JobId[]>([])
  const toggle = (id: JobId) =>
    setPicks((current) =>
      current.includes(id) ? current.filter((pick) => pick !== id) : [...current, id]
    )
  return <Context value={{ picks, toggle }}>{children}</Context>
}

export const useJobPicks = () => useContext(Context)
