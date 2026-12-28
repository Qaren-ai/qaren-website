'use client'

import { Button } from '@/components/button'
import styles from './page.module.css'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className={`wrap section ${styles.article}`}>
      <h1>Something went wrong on our side.</h1>
      <p>Please try again. If it keeps happening, come back in a few minutes.</p>
      <p>
        <Button onClick={reset}>Try again</Button>
      </p>
    </section>
  )
}
