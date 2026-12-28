'use client'

import { useState } from 'react'
import { ACTIONS, POLICIES, type Policy } from '@/content/permissions'
import styles from './control.module.css'

const startingPolicies = () =>
  Object.fromEntries(ACTIONS.map((action) => [action.id, action.start])) as Record<string, Policy>

export function Control() {
  const [policies, setPolicies] = useState(startingPolicies)

  return (
    <section id="control" className={styles.section}>
      <div className="wrap section">
        <div className={styles.intro}>
          <h2 className="heading">You set how much it may do alone.</h2>
          <p className={`lead ${styles.lead}`}>
            A firm starts with everything on Ask. Once you trust a step, let it run. A few rules
            stay the same whatever you choose. Try the switches.
          </p>
        </div>
        <div className={styles.actions}>
          {ACTIONS.map((action) => {
            const policy = policies[action.id] ?? action.start
            return (
              <fieldset key={action.id} className={styles.action}>
                <legend className={styles.legend}>
                  <span className={styles.name}>{action.name}</span>{' '}
                  <span className={styles.system}>{action.system}</span>
                </legend>
                <div className={styles.options}>
                  {POLICIES.map(({ id, label }) => (
                    <label key={id} className={styles.option} data-policy={id}>
                      <input
                        type="radio"
                        name={`policy-${action.id}`}
                        value={id}
                        checked={policy === id}
                        disabled={!action.allowed.includes(id)}
                        onChange={() => setPolicies({ ...policies, [action.id]: id })}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
                <p className={styles.outcome} aria-live="polite">
                  {action.outcome[policy]}
                </p>
              </fieldset>
            )
          })}
        </div>
      </div>
    </section>
  )
}
