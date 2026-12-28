import type { Metadata } from 'next'
import styles from '../page.module.css'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What the Qaren website collects, why, and where it goes.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <article className={`wrap section ${styles.article}`}>
      <h1>Privacy</h1>
      <p>This page is about the website at qaren.ca. It does not cover the Qaren product.</p>

      <h2>When you visit</h2>
      <p>
        The website sets no cookies and uses no analytics or advertising trackers. Like most web
        servers, ours writes a log line for each visit with the time, the page, your IP address and
        your browser. We use the logs to keep the website running and safe.
      </p>

      <h2>When you request a demo</h2>
      <p>
        We receive the name, email address, firm and message you type into the form. The website
        passes them on to us as an email through our email provider, Resend, and keeps no copy of
        its own. We use them to reply to you and to arrange the demo.
      </p>
      <p>
        Please do not send confidential information about a client or a matter through the form.
      </p>

      <h2>Your choices</h2>
      <p>
        You can ask us to show, correct or delete what you sent. Reply to any email from us, or use
        the form on the home page and say what you would like.
      </p>
    </article>
  )
}
