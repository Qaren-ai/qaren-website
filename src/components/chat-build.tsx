import styles from './chat-build.module.css'

const STEPS = [
  { system: 'Schedule', text: 'Every Monday at nine' },
  { system: 'Adobe Sign', text: 'List retainers nobody has signed' },
  { system: 'A person', text: 'Ask whether to remind them', person: true },
  { system: 'Adobe Sign', text: 'Remind the signers' },
] as const

export function ChatBuild() {
  return (
    <section className={styles.section}>
      <div className={`wrap section ${styles.grid}`}>
        <div className={styles.copy}>
          <h2 className="heading">Need another job? Describe it.</h2>
          <p className="lead">
            Tell Qaren in Chat what should happen, and it builds the workflow. Open it in the visual
            builder whenever you want to change a step yourself.
          </p>
        </div>
        <figure className={styles.figure}>
          <p className={styles.message}>
            Every Monday at nine, find the retainers nobody has signed and ask me whether to remind
            the signers.
          </p>
          <ol className={styles.steps}>
            {STEPS.map((step) => (
              <li key={step.text} className={styles.step} data-person={'person' in step}>
                <span className={styles.system}>{step.system}</span>
                {step.text}
              </li>
            ))}
          </ol>
          <figcaption className={styles.caption}>An example, drawn in a simplified way</figcaption>
        </figure>
      </div>
    </section>
  )
}
