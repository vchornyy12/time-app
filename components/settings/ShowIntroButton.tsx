'use client'

import { useRouter } from 'next/navigation'
import { SHOW_INTRO_EVENT } from '@/components/onboarding/WelcomeModal'

/** Opens the three-step intro again, over the Inbox. */
export function ShowIntroButton() {
  const router = useRouter()

  function showIntro() {
    router.push('/inbox')
    // The intro lives in the app layout, which stays mounted across this navigation.
    window.dispatchEvent(new Event(SHOW_INTRO_EVENT))
  }

  return (
    <button
      type="button"
      onClick={showIntro}
      className="shrink-0 text-sm px-4 py-2 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
      style={{
        background: 'var(--bg-surface-hover)',
        border: '1px solid var(--border-subtle)',
        color: 'var(--text-secondary)',
      }}
    >
      Show intro again
    </button>
  )
}
