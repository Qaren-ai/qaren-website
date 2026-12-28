import Link from 'next/link'
import { ButtonLink } from '@/components/button'
import { SampleRun } from '@/components/sample-run'
import styles from './hero.module.css'

export function Hero() {
  return (
    <section className={styles.hero}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.copy}>
          <h1 className={styles.title}>Qaren does the admin. You make the decisions.</h1>
          <p className={styles.lead}>
            Qaren is AI workflow automation built for law firms. It takes a new client from first
            enquiry to signed retainer, and stops to ask a person whenever something needs a yes.
          </p>
          <div className={styles.actions}>
            <ButtonLink href="/#demo" arrow>
              Request a demo
            </ButtonLink>
            <Link href="/#how" className={styles.more}>
              See how it works
            </Link>
          </div>
        </div>
        <div className={styles.run}>
          <SampleRun />
        </div>
      </div>
    </section>
  )
}
