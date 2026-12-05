import { cookies } from 'next/headers'
import type { User } from '@supabase/supabase-js'
import { TERMS_COOKIE, TERMS_VERSION, hasAcceptedTerms } from '@/lib/legal/terms'
import { recordTermsAcceptance } from '@/lib/actions/consent'
import { createClient } from '@/lib/supabase/server'

/**
 * Records the Terms the user ticked on /register, carried here by a short-lived cookie.
 * Without the cookie (the link opened on another device) the consent page asks again.
 */
export async function recordPendingTerms(user: User | null | undefined): Promise<void> {
  if (!user || hasAcceptedTerms(user.app_metadata)) return
  const cookieStore = await cookies()
  if (cookieStore.get(TERMS_COOKIE)?.value !== TERMS_VERSION) return
  try { await recordTermsAcceptance(user.id) } catch { return /* the consent page asks again */ }
  cookieStore.delete(TERMS_COOKIE)
  // The middleware reads consent from the session token, which predates it.
  // A new token carries it; if the refresh fails the consent page asks again.
  const supabase = await createClient()
  await supabase.auth.refreshSession().catch(() => {})
}
