import type { ReactNode } from 'react'
import type { JobId } from '@/content/jobs'
import styles from './job-scene.module.css'

const NAMES = ['Whitaker, Joan', 'Whitfield Homes', 'Whitman, Rosa', 'Whittle Estate']

/** Free and taken times of a week, row by row. The client picks the one on Thursday. */
const WEEK = 'xx.xx .xxx. xxx.x x.xxx'.replaceAll(' ', '').split('')
const PICKED = 13

const WAVE = Array.from({ length: 36 }, (_, index) => index)

const Tick = () => (
  <svg className={styles.tick} viewBox="0 0 16 16" fill="none">
    <path d="m3.5 8.5 3 3 6-7" pathLength="1" />
  </svg>
)

const SCENES: Record<JobId, ReactNode> = {
  enquiries: (
    <div className={`${styles.sheet} ${styles.check}`}>
      <p className={styles.search}>
        <svg viewBox="0 0 16 16" fill="none">
          <path d="M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm3.3-1.2 3.2 3.2" />
        </svg>
        <span className={styles.typed}>Whitlock, Dana</span>
      </p>
      <ul className={styles.names}>
        {NAMES.map((name) => (
          <li key={name}>
            {name}
            <span>Someone else</span>
          </li>
        ))}
      </ul>
      <p className={styles.verdict}>
        <Tick /> No conflict found
      </p>
    </div>
  ),
  email: (
    <div className={styles.mail}>
      <div className={styles.incoming}>
        <span className={styles.from}>Dana Whitlock</span>
        What should I bring on Thursday?
      </div>
      <div className={`${styles.sheet} ${styles.reply}`}>
        <span className={styles.from}>Draft reply</span>
        <span className={styles.type}>Hello Dana,</span>
        <span className={styles.type}>please bring a photo ID and any</span>
        <span className={styles.type}>court papers you have received.</span>
        <span className={styles.type}>We look forward to meeting you.</span>
      </div>
    </div>
  ),
  consultations: (
    <div className={`${styles.sheet} ${styles.week}`}>
      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
        <span key={day} className={styles.day}>
          {day}
        </span>
      ))}
      {WEEK.map((slot, index) => (
        <span key={index} className={styles.slot} data-free={slot === '.'}>
          {index === PICKED && <span className={styles.booked}>10:30</span>}
        </span>
      ))}
    </div>
  ),
  notes: (
    <div className={styles.meeting}>
      <div className={styles.wave}>
        {WAVE.map((bar) => (
          <span key={bar} />
        ))}
      </div>
      <ul className={styles.notes}>
        <li>Separated in October</li>
        <li>Two children, six and nine</li>
        <li>Next step is a retainer</li>
      </ul>
    </div>
  ),
  retainers: (
    <div className={`${styles.sheet} ${styles.paper}`}>
      <p className={styles.paperTitle}>Retainer agreement</p>
      {[
        ['Client', 'Dana Whitlock'],
        ['Matter', 'Parenting'],
        ['Deposit', '$2,500'],
      ].map(([label, value]) => (
        <p key={label} className={styles.blank}>
          {label}
          <span>
            <span className={styles.filled}>{value}</span>
          </span>
        </p>
      ))}
    </div>
  ),
  deposits: (
    <div className={styles.money}>
      <p className={`${styles.sheet} ${styles.payment}`}>
        <strong>$1,500</strong> Payment 4812
        <span className={styles.recorded}>
          <Tick /> Recorded
        </span>
      </p>
      <p className={styles.again}>
        <strong>$1,500</strong> Payment 4812 <span>Already there</span>
      </p>
      <p className={`${styles.sheet} ${styles.entry}`}>
        QuickBooks deposit <span>Prepared</span>
      </p>
    </div>
  ),
  questions: (
    <div className={styles.chat}>
      <p className={styles.asked}>Who has the Whitlock matter?</p>
      <div className={styles.answer}>
        <p className={styles.dots}>
          <span />
          <span />
          <span />
        </p>
        <p className={`${styles.sheet} ${styles.said}`}>
          Priya Nair. It opened on Thursday, and part of the deposit has arrived.
        </p>
      </div>
    </div>
  ),
}

/** One small picture per job, drawn from the inside of the work rather than from a screen. */
export const JobScene = ({ id }: { id: JobId }) => <div className={styles.scene}>{SCENES[id]}</div>
