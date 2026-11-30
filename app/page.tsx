import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { getUser } from '@/lib/supabase/server'
import { LandingPage } from '@/components/marketing/LandingPage'
import { getLandingStats } from '@/lib/stats'

const TITLE = 'time24 — GTD Task Manager That Works with Claude and ChatGPT'
const DESCRIPTION =
  'Free Getting Things Done app: capture everything, process each item with a guided wizard, and let Claude or ChatGPT add action items from email, meetings and chat to your Inbox.'

export const metadata: Metadata = {
  // Absolute: skip the "%s | time24" template so the brand is not repeated
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: 'time24',
    url: 'https://time24.pro',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'time24 — GTD task manager' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/og.png'],
  },
}

export default async function RootPage() {
  const {
    data: { user },
  } = await getUser()
  if (user) redirect('/inbox')
  const stats = await getLandingStats()
  return <LandingPage stats={stats} />
}
