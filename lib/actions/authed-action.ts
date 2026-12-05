import type { SupabaseClient, User } from '@supabase/supabase-js'
import { createClient, getUser, type SessionUser } from '@/lib/supabase/server'
import { actionContext } from './action-context'

/**
 * Returns an authenticated Supabase client and the current user.
 * Throws 'Unauthorized' if there is no active session.
 * Centralises the auth check so every server action stays DRY.
 */
export async function authedClient(): Promise<{ supabase: SupabaseClient; user: SessionUser; inboxVersion?: string }> {
  const context = actionContext.getStore()
  if (context) return context
  const supabase = await createClient()
  const {
    data: { user },
  } = await getUser()
  if (!user) throw new Error('Unauthorized')
  return { supabase, user }
}

/**
 * Like authedClient, but asks the Auth server, so a revoked session fails at
 * once and the full user record (last_sign_in_at, created_at) is available.
 * One extra round trip: keep it to sensitive operations.
 */
export async function authedClientCheckedWithAuthServer(): Promise<{ supabase: SupabaseClient; user: User }> {
  const context = actionContext.getStore()
  // The HTTP adapter verified its bearer token with the Auth server already.
  if (context) return context
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  return { supabase, user }
}
