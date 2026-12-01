'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Clarity from '@microsoft/clarity'
import {
  CONSENT_EVENT,
  OPEN_CONSENT_EVENT,
  readAnalyticsChoice,
  saveAnalyticsChoice,
  type AnalyticsChoice,
} from '@/lib/consent/analytics-consent'

const CLARITY_PROJECT_ID = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID

/**
 * Asks before loading Microsoft Clarity, and loads it only after "Accept".
 * Without a Clarity project id nothing is tracked, so no banner is shown.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (!CLARITY_PROJECT_ID) return
    const apply = (choice: AnalyticsChoice | null) => {
      if (choice === 'granted') {
        if (!started.current) {
          Clarity.init(CLARITY_PROJECT_ID)
          started.current = true
        }
        Clarity.consentV2({ analytics_Storage: 'granted', ad_Storage: 'denied' })
      } else if (choice === 'denied' && started.current) {
        // Withdrawn: Clarity erases its cookies and stops collecting.
        Clarity.consent(false)
      }
    }
    const initial = readAnalyticsChoice()
    apply(initial)
    if (!initial) queueMicrotask(() => setOpen(true))

    const onChoice = (e: Event) => apply((e as CustomEvent<AnalyticsChoice>).detail)
    const onOpen = () => setOpen(true)
    window.addEventListener(CONSENT_EVENT, onChoice)
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen)
    return () => {
      window.removeEventListener(CONSENT_EVENT, onChoice)
      window.removeEventListener(OPEN_CONSENT_EVENT, onOpen)
    }
  }, [])

  if (!open) return null

  function choose(choice: AnalyticsChoice) {
    saveAnalyticsChoice(choice)
    setOpen(false)
  }

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-3 bottom-3 z-[60] sm:left-auto sm:right-4 sm:bottom-4 sm:max-w-sm glass-card p-4 flex flex-col gap-3 animate-slide-up"
      data-clarity-mask="true"
    >
      <p id="cookie-consent-title" className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
        Help improve time24?
      </p>
      <p className="text-sm leading-snug" style={{ color: 'var(--text-secondary)' }}>
        With your OK we use Microsoft Clarity to see how people move through the site: clicks,
        scrolling and session replays with text masked. Your tasks are never visible to it. You can change
        this any time in{' '}
        <Link href="/privacy#cookies" className="underline">Cookie settings</Link>.
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => choose('denied')} className="btn-glass flex-1">
          Decline
        </button>
        <button type="button" onClick={() => choose('granted')} className="btn-glass flex-1">
          Accept
        </button>
      </div>
    </div>
  )
}

/** A link-style button that reopens the banner (footer, Privacy Policy, Settings). */
export function CookieSettingsButton({ className }: { className?: string }) {
  if (!CLARITY_PROJECT_ID) return null
  return (
    <button
      type="button"
      className={className ?? 'underline'}
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
    >
      Cookie settings
    </button>
  )
}
