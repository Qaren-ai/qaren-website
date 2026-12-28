'use client'

import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { JobScene } from '@/components/job-scene'
import type { JOBS } from '@/content/jobs'
import styles from './jobs.module.css'

interface JobCardProps {
  job: (typeof JOBS)[number]
  chosen: boolean
  onToggle: () => void
}

/**
 * The scene plays once when the card scrolls into view, and again when a mouse points at it. Before
 * the script runs, and for people who ask for less motion, it simply shows the finished work.
 */
export function JobCard({ job, chosen, onToggle }: JobCardProps) {
  const card = useRef<HTMLLIElement>(null)
  const [scene, setScene] = useState<'waiting' | 'playing'>()

  useEffect(() => {
    if (!card.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setScene(entry?.isIntersecting ? 'playing' : 'waiting')
        if (entry?.isIntersecting) observer.disconnect()
      },
      { threshold: 0.55 }
    )
    observer.observe(card.current)
    return () => observer.disconnect()
  }, [])

  const replay = ({ pointerType }: PointerEvent) => {
    if (pointerType !== 'mouse' || scene !== 'playing') return
    const steps = (card.current?.getAnimations({ subtree: true }) ?? []).filter(
      (animation) => animation instanceof CSSAnimation && animation.timeline === document.timeline
    )
    if (steps.some(({ playState }) => playState === 'running')) return
    for (const step of steps) {
      step.currentTime = 0
      step.play()
    }
  }

  return (
    <li
      ref={card}
      className={styles.card}
      data-job={job.id}
      data-scene={scene}
      data-chosen={chosen}
      onPointerEnter={replay}
    >
      <div className={styles.head}>
        <h3 className={styles.name}>{job.name}</h3>
        <button
          type="button"
          className={styles.pick}
          aria-pressed={chosen}
          aria-label={`Show me ${job.name.toLowerCase()}`}
          onClick={onToggle}
        >
          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path className={styles.plus} d="M8 3v10M3 8h10" />
            <path className={styles.tick} d="m3.5 8.5 3 3 6-7" />
          </svg>
          {chosen ? 'Picked' : 'Show me'}
        </button>
        <p className={styles.does}>{job.does}</p>
      </div>
      <div className={styles.stage} aria-hidden="true">
        <JobScene id={job.id} />
      </div>
      <p className={styles.flag}>
        <strong>{job.who}</strong>
        <span>{job.asks}</span>
      </p>
    </li>
  )
}
