/** Bump when the Terms or Privacy Policy change in a way users must accept again. */
export const TERMS_VERSION = '2026-12-01'

/** Short-lived cookie set by /register so a Google sign-up keeps its acceptance. */
export const TERMS_COOKIE = 't24_terms'

/** Acceptance lives in app_metadata: only the server can write it, and sign-in providers never overwrite it. */
export function hasAcceptedTerms(appMetadata: Record<string, unknown> | undefined | null): boolean {
  return appMetadata?.terms_version === TERMS_VERSION
}
