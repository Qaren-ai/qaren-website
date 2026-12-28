import { ButtonLink } from '@/components/button'
import styles from './page.module.css'

export default function NotFound() {
  return (
    <section className={`wrap section ${styles.article}`}>
      <h1>There is nothing filed here.</h1>
      <p>The page may have moved, or the address has a typo in it.</p>
      <p>
        <ButtonLink href="/">Go to the home page</ButtonLink>
      </p>
    </section>
  )
}
