import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { cache } from 'react'
import type { User } from '@supabase/supabase-js'

// React cache is scoped to a server render/request, never shared across users.
export const createClient = cache(async () => {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from a Server Component — safe to ignore.
            // Middleware will handle session refresh.
          }
        },
      },
    }
  )
})

/** What a verified session token says about the user. */
export type SessionUser = Pick<User, 'id' | 'email' | 'app_metadata' | 'user_metadata'>

/**
 * The signed-in user, verified from the session token's signature (ES256, the
 * public keys cached in memory) instead of a call to the Auth server. In
 * production the server and the database are on different continents, so
 * every call saved is a transatlantic round trip on each page and action.
 *
 * A token stays valid until it expires (an hour at most), even if the session
 * was revoked elsewhere. Use getUser() on the client for operations that must
 * catch that, as deleteAccount does.
 */
export const getUser = cache(async (): Promise<{ data: { user: SessionUser | null } }> => {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getClaims()
  if (error || !data) return { data: { user: null } }
  return { data: { user: sessionUserFromClaims(data.claims) } }
})

export function sessionUserFromClaims(claims: {
  sub: string
  email?: string
  app_metadata?: User['app_metadata']
  user_metadata?: User['user_metadata']
}): SessionUser {
  return {
    id: claims.sub,
    email: claims.email,
    app_metadata: claims.app_metadata ?? {},
    user_metadata: claims.user_metadata ?? {},
  }
}
