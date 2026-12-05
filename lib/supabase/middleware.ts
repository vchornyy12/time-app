import { safeInternalPath } from '@/lib/utils/safe-internal-path'
import { stripProviderCredentials } from './strip-provider-credentials'
import { createServerClient } from '@supabase/ssr'
import { hasAcceptedTerms } from '@/lib/legal/terms'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest, requestHeaders = new Headers(request.headers)) {
  let supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } })
  // These exact endpoints verify a mobile bearer token themselves and return JSON
  // errors. Cookie-only redirects would otherwise prevent native authentication.
  // The MCP endpoint and its OAuth discovery document authenticate AI connectors
  // with bearer tokens (or are public), so they must not get the login redirect.
  const bearerRoutes = request.nextUrl.pathname === '/api/mobile/process-inbox'
    || request.nextUrl.pathname === '/api/mobile/task-action'
    || request.nextUrl.pathname === '/api/mcp'
    || request.nextUrl.pathname.startsWith('/.well-known/oauth-protected-resource')
  if (bearerRoutes) return supabaseResponse

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          requestHeaders.set('cookie', request.headers.get('cookie') ?? '')
          supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Verifies the session token's signature locally (ES256, cached public keys)
  // and refreshes an expired token, without asking the Auth server on every
  // request. app_metadata comes from the token: acceptTerms refreshes the
  // session so a new consent is in it at once.
  const { data: claimsData } = await supabase.auth.getClaims()

  let user = claimsData ? { app_metadata: claimsData.claims.app_metadata ?? {} } : null
  if (user) {
    try { await stripProviderCredentials(supabase) } catch {
      await supabase.auth.signOut({ scope: 'local' })
      user = null
    }
  }
  const redirectWithCookies = (url: URL) => {
    const response = NextResponse.redirect(url)
    for (const cookie of supabaseResponse.cookies.getAll()) response.cookies.set(cookie)
    return response
  }

  const pathname = request.nextUrl.pathname
  // Only app pages need a session. Everything else is public, so an unknown
  // address gets a real 404 instead of a redirect to /login.
  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname === prefix || pathname.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`)
  )

  if (!user && isProtected) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    // An AI connector sends the user to the consent page; bring them back after sign-in.
    if (pathname === '/oauth/consent') url.searchParams.set('next', `${pathname}${request.nextUrl.search}`)
    return redirectWithCookies(url)
  }

  // Signed in but has not accepted the current Terms and Privacy Policy
  // (Google sign-in from /login, or an account from before this version).
  if (user && isProtected && !pathname.startsWith('/api/') && pathname !== '/consent'
    && !hasAcceptedTerms(user.app_metadata)) {
    const url = request.nextUrl.clone()
    url.pathname = '/consent'
    url.search = ''
    url.searchParams.set('next', `${pathname}${request.nextUrl.search}`)
    return redirectWithCookies(url)
  }

  if (user && (pathname === '/login' || pathname === '/register')) {
    const next = safeInternalPath(request.nextUrl.searchParams.get('next'), '/inbox')
    return redirectWithCookies(new URL(next, request.nextUrl.origin))
  }

  return supabaseResponse
}

/** Pages and APIs that need a signed-in user. Anything else is public. */
const PROTECTED_PREFIXES = [
  '/inbox', '/next-actions', '/waiting-for', '/calendar', '/someday', '/notes', '/trash',
  '/projects', '/weekly-review', '/analytics', '/settings', '/logbook', '/clarity',
  '/consent', '/oauth/consent', '/api/',
]
