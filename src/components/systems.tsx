'use client'

import { useState } from 'react'
import { MORE_SYSTEMS, PAYMENT_WRITES } from '@/content/home'
import styles from './systems.module.css'

const NUMBERS = ['No systems', 'One system', 'Two systems', 'Three systems', 'Four systems']

export function Systems() {
  const [left, setLeft] = useState<readonly string[]>([])
  const connected = PAYMENT_WRITES.length - left.length

  const toggle = (system: string) =>
    setLeft((current) =>
      current.includes(system) ? current.filter((name) => name !== system) : [...current, system]
    )

  return (
    <section id="systems" className={styles.section}>
      <div className="wrap section">
        <div className={styles.intro}>
          <h2 className="heading">One payment. Every system up to date.</h2>
          <p className="lead">
            Keep the software your firm already pays for. When you set Qaren up you choose the
            systems you use, and it leaves out the steps for the rest. Try it.
          </p>
        </div>

        <div className={styles.setup}>
          <div className={styles.event}>
            <p className={styles.eventTitle}>A client pays the consultation fee</p>
            <p className={styles.eventResult} role="status">
              {NUMBERS[connected]} updated
            </p>
          </div>
          <ul className={styles.writes}>
            {PAYMENT_WRITES.map(({ system, writes, optional }) => {
              const Card = optional ? 'label' : 'div'
              const on = !left.includes(system)
              return (
                <li key={system} className={styles.write} data-on={on}>
                  <span className={styles.wire} aria-hidden="true" />
                  <Card className={styles.card}>
                    <span className={styles.system}>{system}</span>
                    <span className={styles.what}>{on ? writes : 'This step is left out'}</span>
                    {optional ? (
                      <input
                        type="checkbox"
                        role="switch"
                        className={styles.switch}
                        checked={on}
                        aria-label={`Use ${system}`}
                        onChange={() => toggle(system)}
                      />
                    ) : (
                      <span className={styles.always}>Always used</span>
                    )}
                  </Card>
                </li>
              )
            })}
          </ul>
        </div>

        <div className={styles.more}>
          <p className={styles.count}>More than 280 integrations</p>
          <p className={styles.names}>
            {MORE_SYSTEMS.join(', ')} and many others. For the AI itself, use models from OpenAI,
            Anthropic, Google or Mistral, or run one on your own hardware.
          </p>
        </div>
      </div>
    </section>
  )
}
