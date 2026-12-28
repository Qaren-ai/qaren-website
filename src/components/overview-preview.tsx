import styles from './overview-preview.module.css'

const TILES = [
  ['Waiting for an answer', '4'],
  ['Longest wait', '1 day'],
  ['Typical answer time', '2 hours'],
  ['Failed runs', '0'],
] as const

const WAITING = [
  ['A retainer is ready to check', 'Priya Nair', '1 day', 'long'],
  ['A new enquiry needs a decision', 'Sam Reed', '3 hours', 'some'],
  ['An email is ready to check', 'Priya Nair', '40 minutes', 'short'],
  ['Notes of a consultation are ready to check', 'Leo Marsh', '10 minutes', 'short'],
] as const

export function OverviewPreview() {
  return (
    <figure className={styles.screen}>
      <figcaption className={styles.head}>
        <strong>Overview</strong>
        <span>Example with made up data</span>
      </figcaption>
      <dl className={styles.tiles}>
        {TILES.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Question</th>
            <th scope="col">Waits for</th>
            <th scope="col">Waiting</th>
          </tr>
        </thead>
        <tbody>
          {WAITING.map(([question, person, waiting, length]) => (
            <tr key={question}>
              <td>{question}</td>
              <td>{person}</td>
              <td>
                <span className={styles.wait} data-length={length}>
                  {waiting}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
