import { OverviewPreview } from '@/components/overview-preview'
import { BENEFITS, DIFFERENCES } from '@/content/home'
import styles from './difference.module.css'

export function Difference() {
  return (
    <section className="section wrap">
      <div className={styles.top}>
        <div className={styles.copy}>
          <h2 className="heading">It knows what a matter is.</h2>
          <p className="lead">
            A general automation tool moves data between apps. Qaren starts from clients, matters,
            roles and the people who have to say yes.
          </p>
          <ul className={styles.benefits}>
            {BENEFITS.map(({ who, text }) => (
              <li key={who}>
                <strong>{who}</strong> {text}
              </li>
            ))}
          </ul>
        </div>
        <OverviewPreview />
      </div>
      <dl className={styles.list}>
        {DIFFERENCES.map(({ title, text }) => (
          <div key={title} className={styles.item}>
            <dt className={styles.title}>{title}</dt>
            <dd className={styles.text}>{text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
