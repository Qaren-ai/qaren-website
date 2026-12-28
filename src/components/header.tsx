'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { ButtonLink } from '@/components/button'
import { Wordmark } from '@/components/wordmark'
import { NAV_LINKS } from '@/content/home'
import styles from './header.module.css'

export function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className={styles.header}>
      <div className={`wrap ${styles.bar}`}>
        <Link href="/" className={styles.home} aria-label="Qaren home">
          <Wordmark />
        </Link>
        <button
          ref={toggle}
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
        <nav id="site-menu" className={styles.nav} data-open={open} aria-label="Main">
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className={styles.link} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <ButtonLink href="/#demo" small onClick={() => setOpen(false)}>
            Request a demo
          </ButtonLink>
        </nav>
      </div>
    </header>
  )
}
