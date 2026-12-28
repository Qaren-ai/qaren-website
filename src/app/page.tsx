import type { Metadata } from 'next'
import { ChatBuild } from '@/components/chat-build'
import { Chores } from '@/components/chores'
import { Control } from '@/components/control'
import { Demo } from '@/components/demo'
import { Difference } from '@/components/difference'
import { Hero } from '@/components/hero'
import { JobPicksProvider } from '@/components/job-picks'
import { Jobs } from '@/components/jobs'
import { Journey } from '@/components/journey'
import { Systems } from '@/components/systems'
import { SITE } from '@/lib/site'

export const metadata: Metadata = { alternates: { canonical: '/' } }

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/icon.svg`,
    },
    {
      '@type': 'SoftwareApplication',
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      publisher: { '@id': `${SITE.url}/#organization` },
    },
  ],
}

export default function HomePage() {
  return (
    <JobPicksProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <Hero />
      <Chores />
      <Journey />
      <Jobs />
      <ChatBuild />
      <Systems />
      <Control />
      <Difference />
      <Demo />
    </JobPicksProvider>
  )
}
