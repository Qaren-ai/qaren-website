import type { ComponentProps, ReactNode } from 'react'
import styles from './field.module.css'

type Shared = {
  id: string
  label: string
  hint?: ReactNode
  error?: string
}

type FieldProps = Shared &
  (
    | ({ multiline: true } & Omit<ComponentProps<'textarea'>, 'className'>)
    | ({ multiline?: false } & Omit<ComponentProps<'input'>, 'className'>)
  )

export function Field({ id, label, hint, error, ...props }: FieldProps) {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ')
  const wiring = {
    id,
    className: styles.control,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  }

  const { multiline, ...rest } = props
  const control = multiline ? (
    <textarea {...(rest as ComponentProps<'textarea'>)} {...wiring} />
  ) : (
    <input {...(rest as ComponentProps<'input'>)} {...wiring} />
  )

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className={styles.hint}>
          {hint}
        </p>
      )}
      {control}
      {error && (
        <p id={`${id}-error`} className={styles.error}>
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="6.75" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M8 4.75v3.75m0 2.5v.01"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}
