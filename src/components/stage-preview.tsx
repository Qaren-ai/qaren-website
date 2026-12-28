import type { ReactNode } from 'react'
import type { STAGES } from '@/content/home'
import styles from './stage-preview.module.css'

export type StageId = (typeof STAGES)[number]['id']

const Rows = ({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) => (
  <dl className={styles.rows}>
    {rows.map(([term, value]) => (
      <div key={term}>
        <dt>{term}</dt>
        <dd>{value}</dd>
      </div>
    ))}
  </dl>
)

/** Pictures of screens, so nothing in them is a real button. */
const Options = ({ options }: { options: readonly string[] }) => (
  <p className={styles.options}>
    {options.map((option, index) => (
      <span key={option} data-main={index === 0}>
        {option}
      </span>
    ))}
  </p>
)

const PREVIEWS: Record<StageId, ReactNode> = {
  enquiry: (
    <>
      <Rows
        rows={[
          ['Recommendation', 'Accept'],
          ['Conflict check', 'Nothing found'],
          ['Priority', 'Normal'],
          ['Lawyer', 'Priya Nair'],
        ]}
      />
      <Options options={['Accept', 'Ask first', 'Decline']} />
    </>
  ),
  booking: (
    <>
      <p className={styles.paid}>Consultation fee paid</p>
      <p className={styles.day}>Thursday 14 January</p>
      <p className={styles.times}>
        {['9:00', '10:30', '11:15', '14:00', '15:30', '16:15'].map((time) => (
          <span key={time} data-main={time === '10:30'}>
            {time}
          </span>
        ))}
      </p>
    </>
  ),
  meeting: (
    <>
      <p className={styles.note}>
        Separated in October. Two children, aged six and nine. Both parents want to keep the house.
      </p>
      <Options options={['Retained', 'Follow up', 'Not retained']} />
    </>
  ),
  retainer: (
    <Rows
      rows={[
        [
          'Dana Whitlock, client',
          <span key="s" className={styles.ok}>
            Signed
          </span>,
        ],
        ['Priya Nair, lawyer', 'Signs last'],
        ['Reminder', 'Every other day'],
      ]}
    />
  ),
  deposit: (
    <>
      <p className={styles.amount}>
        <strong>$1,500</strong> of $2,500 received
      </p>
      <p className={styles.bar} aria-hidden="true" />
      <Rows rows={[['Link for the rest', 'Waiting for a yes']]} />
    </>
  ),
}

export function StagePreview({ stage, title }: { stage: StageId; title: string }) {
  return (
    <figure className={styles.screen}>
      <figcaption className={styles.title}>{title}</figcaption>
      {PREVIEWS[stage]}
    </figure>
  )
}
