import Link from 'next/link'
import { Wordmark } from '@/components/wordmark'
import { NAV_LINKS } from '@/content/home'
import styles from './footer.module.css'

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.inner}`}>
        <div>
          <Wordmark />
          <p className={styles.line}>AI workflow automation for law firms.</p>
        </div>
        <nav className={styles.links} aria-label="Footer">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  )
}
