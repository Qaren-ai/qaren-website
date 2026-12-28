'use client'

import { useEffect, useReducer, useRef, useState } from 'react'
import { Button } from '@/components/button'
import { Field } from '@/components/field'
import { RUN_STEPS, SAMPLE_EMAIL } from '@/content/run'
import { INITIAL_RUN, runReducer } from '@/lib/run-machine'
import styles from './sample-run.module.css'

const STEP_MS = 850

export function SampleRun() {
  const [run, dispatch] = useReducer(runReducer, INITIAL_RUN)
  const [email, setEmail] = useState(SAMPLE_EMAIL)
  const panel = useRef<HTMLDivElement>(null)
  const interacted = useRef(false)

  const current = RUN_STEPS[run.position]
  const working = run.outcome === 'open' && current?.kind === 'auto'
  const view = run.outcome !== 'open' ? run.outcome : working ? 'working' : current?.id

  useEffect(() => {
    if (!working) return
    const timer = setTimeout(() => dispatch({ type: 'tick' }), STEP_MS)
    return () => clearTimeout(timer)
  }, [working, run.position])

  // The button that was pressed is gone by now, so keyboard focus follows the run.
  useEffect(() => {
    if (interacted.current) panel.current?.focus({ preventScroll: true })
  }, [view])

  const act = (type: 'approve' | 'decline' | 'restart') => {
    interacted.current = true
    if (type === 'restart') setEmail(SAMPLE_EMAIL)
    dispatch({ type })
  }

  return (
    <section className={styles.sheet} aria-label="Sample run">
      <header className={styles.head}>
        <p className={styles.title}>New enquiry from Dana Whitlock</p>
        <p className={styles.note}>Sample run with made up names. Try it.</p>
      </header>

      <ol className={styles.steps}>
        {RUN_STEPS.map((step, index) => {
          const done = index < run.position
          const active = index === run.position && run.outcome === 'open'
          const waiting = active && step.kind === 'decision'
          return (
            <li
              key={step.id}
              className={styles.step}
              data-kind={step.kind}
              data-state={done ? 'done' : active ? 'active' : 'pending'}
              aria-current={active ? 'step' : undefined}
            >
              <span className={styles.node} aria-hidden="true" />
              <span className={styles.label}>
                {done && step.kind === 'decision' ? step.settled : step.label}
              </span>
              {waiting ? (
                <span className={styles.flag}>Your decision</span>
              ) : (
                <span className={styles.detail}>
                  {step.kind === 'decision' ? (done ? step.label : 'A person') : step.detail}
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <div ref={panel} className={styles.panel} data-view={view} tabIndex={-1} aria-live="polite">
        {view === 'working' && <p className={styles.quiet}>Qaren is working on it.</p>}

        {view === 'enquiry' && (
          <>
            <p>
              Separation and parenting. No conflict found. Qaren recommends that Priya Nair takes
              it.
            </p>
            <div className={styles.actions}>
              <Button small onClick={() => act('approve')}>
                Accept
              </Button>
              <Button look="plain" small onClick={() => act('decline')}>
                Decline
              </Button>
            </div>
          </>
        )}

        {view === 'email' && (
          <>
            <Field
              multiline
              id="sample-email"
              label="Change the draft if you like"
              rows={3}
              maxLength={600}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <div className={styles.actions}>
              <Button small onClick={() => act('approve')}>
                Approve and send
              </Button>
            </div>
          </>
        )}

        {view === 'declined' && (
          <>
            <p>
              Qaren drafts a kind refusal for you to check, and the run ends there. No matter, no
              folders, nothing to clean up.
            </p>
            <div className={styles.actions}>
              <Button look="plain" small onClick={() => act('restart')}>
                Run it again
              </Button>
            </div>
          </>
        )}

        {view === 'done' && (
          <>
            <p>
              You made two decisions. Qaren did the other nine steps. This sample firm lets it
              update Clio, OneDrive and QuickBooks without asking.
            </p>
            <div className={styles.actions}>
              <Button look="plain" small onClick={() => act('restart')}>
                Run it again
              </Button>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
