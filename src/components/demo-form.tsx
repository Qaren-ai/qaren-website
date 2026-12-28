'use client'

import {
  type ChangeEvent,
  type FocusEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { Button } from '@/components/button'
import { Field } from '@/components/field'
import { useJobPicks } from '@/components/job-picks'
import { JOBS } from '@/content/jobs'
import { checkField, type DemoField, type FieldErrors } from '@/lib/demo-field'
import styles from './demo.module.css'

type Status = 'idle' | 'sending' | 'sent' | 'limited' | 'failed'
type Control = HTMLInputElement | HTMLTextAreaElement

const PROBLEMS: Partial<Record<Status, string>> = {
  limited: 'That is a lot of requests from one place. Please try again in ten minutes.',
  failed: 'We could not send your request. Nothing you typed is lost, so please try again shortly.',
}

const REQUIRED: readonly DemoField[] = ['name', 'firm', 'email']

export function DemoForm() {
  const { picks, toggle } = useJobPicks()
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [noteOpen, setNoteOpen] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const sent = useRef<HTMLDivElement>(null)
  const note = useRef<HTMLDivElement>(null)
  const pressing = useRef(false)

  useEffect(() => {
    if (status === 'sent') sent.current?.focus()
  }, [status])

  useEffect(() => {
    if (noteOpen) note.current?.querySelector('textarea')?.focus()
  }, [noteOpen])

  useEffect(() => {
    const press = () => void (pressing.current = true)
    const release = () => void (pressing.current = false)
    document.addEventListener('pointerdown', press, true)
    document.addEventListener('pointerup', release, true)
    document.addEventListener('pointercancel', release, true)
    return () => {
      document.removeEventListener('pointerdown', press, true)
      document.removeEventListener('pointerup', release, true)
      document.removeEventListener('pointercancel', release, true)
    }
  }, [])

  const sending = status === 'sending'

  const showErrors = (found: FieldErrors) => {
    setErrors(found)
    setStatus('idle')
    const first = REQUIRED.find((field) => found[field]) ?? (found.message ? 'message' : undefined)
    if (first) form.current?.querySelector<Control>(`[name="${first}"]`)?.focus()
  }

  /**
   * Speaks up after someone leaves a field they filled in wrongly, never while they type. A message
   * pushes the rest of the form down, so it waits until a press is over: otherwise the button being
   * pressed moves away and the click is lost.
   */
  const onBlur = ({ target }: FocusEvent<Control>) => {
    const field = target.name as DemoField
    const check = () => {
      const problem = target.value.trim() && checkField(field, target.value)
      if (problem) setErrors((current) => ({ ...current, [field]: problem }))
    }
    const afterClick = () => setTimeout(check)
    if (pressing.current) document.addEventListener('pointerup', afterClick, { once: true })
    else afterClick()
  }

  const onChange = ({ target }: ChangeEvent<Control>) => {
    const field = target.name as DemoField
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    const data = new FormData(event.currentTarget)
    const text = (field: string) => String(data.get(field) ?? '')

    const found: FieldErrors = {}
    for (const field of REQUIRED) {
      const problem = checkField(field, text(field))
      if (problem) found[field] = problem
    }
    if (Object.keys(found).length > 0) return showErrors(found)

    setErrors({})
    setStatus('sending')
    try {
      const response = await fetch('/api/demo-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data), jobs: picks }),
      })
      if (response.ok) {
        setSentTo(text('email').trim())
        return setStatus('sent')
      }
      if (response.status === 429) return setStatus('limited')
      if (response.status === 422) {
        const { fields } = (await response.json()) as { fields?: FieldErrors }
        if (fields && Object.keys(fields).length > 0) return showErrors(fields)
      }
      setStatus('failed')
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div ref={sent} className={`${styles.card} ${styles.sent}`} tabIndex={-1} role="status">
        <svg className={styles.done} viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="24" pathLength="1" />
          <path d="m18 29 7 7 14-15" pathLength="1" />
        </svg>
        <h3>Thank you. We have it.</h3>
        <p>
          We will reply to <strong>{sentTo}</strong>.
        </p>
      </div>
    )
  }

  const shared = { onBlur, onChange, readOnly: sending }
  const problem = PROBLEMS[status]

  return (
    <form
      ref={form}
      className={`${styles.card} ${styles.form}`}
      onSubmit={submit}
      noValidate
      aria-label="Request a demo"
      aria-busy={sending}
    >
      <div className={styles.pair}>
        <Field
          {...shared}
          id="demo-name"
          name="name"
          label="Your name"
          autoComplete="name"
          maxLength={120}
          error={errors.name}
          required
        />
        <Field
          {...shared}
          id="demo-firm"
          name="firm"
          label="Firm"
          autoComplete="organization"
          maxLength={160}
          error={errors.firm}
          required
        />
      </div>
      <Field
        {...shared}
        id="demo-email"
        name="email"
        type="email"
        label="Work email"
        placeholder="name@firm.ca"
        autoComplete="email"
        maxLength={200}
        error={errors.email}
        required
      />

      <fieldset className={styles.jobs}>
        <legend>What would you hand over first?</legend>
        <p className={styles.hint}>Pick any that apply, or leave it open.</p>
        <div className={styles.chips}>
          {JOBS.map(({ id, name }) => (
            <label key={id} className={styles.chip}>
              <input
                type="checkbox"
                checked={picks.includes(id)}
                onChange={() => toggle(id)}
                disabled={sending}
              />
              <span>
                <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="m3.5 8.5 3 3 6-7" />
                </svg>
                {name}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {noteOpen ? (
        <div ref={note} className={styles.note}>
          <Field
            {...shared}
            multiline
            id="demo-message"
            name="message"
            label="Anything we should know"
            rows={3}
            maxLength={2000}
            error={errors.message}
          />
        </div>
      ) : (
        <button type="button" className={styles.addNote} onClick={() => setNoteOpen(true)}>
          <span aria-hidden="true">+</span> Add a note
        </button>
      )}

      <div className={styles.trap} aria-hidden="true">
        <label htmlFor="demo-website">Leave this empty</label>
        <input id="demo-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.finish}>
        <Button type="submit" look="dark" busy={sending} arrow>
          {sending ? 'Sending' : 'Request a demo'}
        </Button>
        <p className={styles.problem} role="alert">
          {problem}
        </p>
      </div>
    </form>
  )
}
