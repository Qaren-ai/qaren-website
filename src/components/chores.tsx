import { CHORES } from '@/content/home'
import styles from './chores.module.css'

export function Chores() {
  return (
    <section className={`section wrap ${styles.grid}`}>
      <div className={styles.copy}>
        <h2 className="heading">Every new client arrives with a to do list.</h2>
        <p className="lead">
          Most of it has nothing to do with law. It still lands on lawyers and staff, one small job
          at a time, and each one waits for somebody to remember it.
        </p>
        <p className="lead">
          Qaren crosses off the admin. What is left is the part that needs you.
        </p>
      </div>
      <ul className={styles.pad}>
        {CHORES.map(({ text, owner }) => (
          <li key={text} className={styles.chore} data-owner={owner}>
            <span className="visually-hidden">
              {owner === 'qaren' ? 'Done by Qaren: ' : 'Stays with a lawyer: '}
            </span>
            <span className={styles.text}>{text}</span>
            {owner === 'lawyer' && (
              <span className={styles.flag} aria-hidden="true">
                You
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
