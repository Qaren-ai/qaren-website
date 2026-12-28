import { StagePreview } from '@/components/stage-preview'
import { STAGES } from '@/content/home'
import styles from './journey.module.css'

export function Journey() {
  return (
    <section id="how" className={styles.section}>
      <div className="wrap section">
        <div className={styles.intro}>
          <h2 className="heading">It works until it needs you, then it waits.</h2>
          <p className="lead">
            Something starts the workflow. AI reads, drafts and recommends, and ordinary steps move
            the information along. When the next step belongs to a person, Qaren asks in the app, in
            Microsoft Teams or by email, and carries on after the answer.
          </p>
        </div>
        <ol className={styles.stages}>
          {STAGES.map((stage) => (
            <li key={stage.id} className={styles.stage}>
              <div className={styles.copy}>
                <h3 className={styles.title}>{stage.title}</h3>
                <p className={styles.work}>{stage.work}</p>
              </div>
              <div className={styles.stop}>
                <span className={styles.ring} aria-hidden="true" />
                <div className={styles.ask}>
                  <p className={styles.question}>{stage.question}</p>
                  <p>{stage.asks}</p>
                </div>
                <StagePreview stage={stage.id} title={stage.screen} />
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.caption}>
          The screens are simplified, and the names, dates and amounts in them are made up.
        </p>
      </div>
    </section>
  )
}
