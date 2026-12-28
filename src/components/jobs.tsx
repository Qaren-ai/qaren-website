'use client'

import { ButtonLink } from '@/components/button'
import { JobCard } from '@/components/job-card'
import { useJobPicks } from '@/components/job-picks'
import { JOBS } from '@/content/jobs'
import styles from './jobs.module.css'

const picked = (count: number) => (count === 1 ? '1 job picked' : `${count} jobs picked`)

export function Jobs() {
  const { picks, toggle } = useJobPicks()

  return (
    <section id="jobs" className="section wrap">
      <div className={styles.intro}>
        <h2 className="heading">Seven jobs, start to finish.</h2>
        <p className="lead">
          Watch Qaren do the work and hand the last word to a person. Pick the jobs you would give
          away and we will show you those.
        </p>
      </div>

      <ul className={styles.grid}>
        {JOBS.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            chosen={picks.includes(job.id)}
            onToggle={() => toggle(job.id)}
          />
        ))}
      </ul>

      <div className={styles.next}>
        <p className={styles.caption}>The people, messages and amounts are made up.</p>
        <p role="status" className={styles.status} data-ready={picks.length > 0}>
          {picks.length > 0 ? picked(picks.length) : 'Pick a job to see it in your demo'}
        </p>
        <ButtonLink href="/#demo" arrow>
          Request a demo
        </ButtonLink>
      </div>
    </section>
  )
}
