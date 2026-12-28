import styles from './wordmark.module.css'

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="12 11 41 42" fill="none" aria-hidden="true">
      <circle cx="31" cy="30" r="15" stroke="currentColor" strokeWidth="6" />
      <path d="M37 37 49 49" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className={styles.wordmark}>
      <Mark className={styles.mark} />
      Qaren
    </span>
  )
}
