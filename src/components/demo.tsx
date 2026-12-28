import Link from 'next/link'
import { DemoForm } from '@/components/demo-form'
import styles from './demo.module.css'

export function Demo() {
  return (
    <section id="demo" className={styles.section}>
      <div className={`wrap section ${styles.grid}`}>
        <div className={styles.copy}>
          <h2 className={styles.title}>Your turn.</h2>
          <p className={styles.lead}>
            Tell us which job you would hand over first. We will show you Qaren doing it, with your
            questions along the way.
          </p>
          <p>
            We use your details to answer you and for nothing else. See{' '}
            <Link href="/privacy">how we handle them</Link>.
          </p>
        </div>
        <DemoForm />
      </div>
    </section>
  )
}
