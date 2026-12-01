/** The visitor's choice about analytics (Microsoft Clarity). Strictly necessary cookies need no choice. */
export type AnalyticsChoice = 'granted' | 'denied'

export const CONSENT_COOKIE = 't24_analytics'
const SIX_MONTHS = 60 * 60 * 24 * 182

/** Fired on window when the choice changes, or when someone asks to reopen the banner. */
export const CONSENT_EVENT = 't24:analytics-consent'
export const OPEN_CONSENT_EVENT = 't24:open-cookie-settings'

export function readAnalyticsChoice(): AnalyticsChoice | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(granted|denied)`))
  return (match?.[1] as AnalyticsChoice | undefined) ?? null
}

export function saveAnalyticsChoice(choice: AnalyticsChoice) {
  const secure = location.protocol === 'https:' ? '; secure' : ''
  document.cookie = `${CONSENT_COOKIE}=${choice}; path=/; max-age=${SIX_MONTHS}; samesite=lax${secure}`
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }))
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))
}
