import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import styles from './button.module.css'

interface Look {
  /** Yellow asks for a decision, dark is the same on yellow, plain is the quieter choice. */
  look?: 'primary' | 'dark' | 'plain'
  small?: boolean
  arrow?: boolean
  children: ReactNode
}

const classes = ({ look = 'primary', small }: Look) =>
  [styles.button, styles[look], small && styles.small].filter(Boolean).join(' ')

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M2.5 8h11m-4.5-4.5L13.5 8 9 12.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ButtonLink({
  look,
  small,
  arrow,
  children,
  ...props
}: Look & Omit<ComponentProps<typeof Link>, 'className'>) {
  return (
    <Link className={classes({ look, small, children })} {...props}>
      {children}
      {arrow && <Arrow />}
    </Link>
  )
}

export function Button({
  look,
  small,
  arrow,
  busy,
  children,
  ...props
}: Look & { busy?: boolean } & Omit<ComponentProps<'button'>, 'className'>) {
  return (
    <button
      type="button"
      className={classes({ look, small, children })}
      aria-disabled={busy || undefined}
      {...props}
    >
      {busy && <span className={styles.spinner} aria-hidden="true" />}
      {children}
      {arrow && !busy && <Arrow />}
    </button>
  )
}
