import type { EmailOtpType } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { safeInternalPath } from '@/lib/google/oauth-state'
import { recordPendingTerms } from '@/lib/legal/record-pending-terms'

// The sign-up email links here with a token hash. Unlike /auth/callback (PKCE), verifying a
// token hash needs nothing from the browser that signed up, so the link works on any device.
const EMAIL_TYPES: readonly EmailOtpType[] = ['email', 'signup']

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = safeInternalPath(searchParams.get('next'), '/inbox')

  if (!tokenHash || !type || !EMAIL_TYPES.includes(type)) {
    return NextResponse.redirect(`${origin}/login?error=confirm`)
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
  if (error || !data.user) {
    // Expired, already used, or mangled by a mail scanner: the login page explains and offers a new link.
    return NextResponse.redirect(`${origin}/login?error=confirm`)
  }

  await recordPendingTerms(data.user)

  // A freshly confirmed account is offered Google Calendar access, as a Google sign-up is.
  return NextResponse.redirect(`${origin}/api/google/auth?next=${encodeURIComponent(next)}`)
}
