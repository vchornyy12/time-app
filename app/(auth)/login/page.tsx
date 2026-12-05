'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Loader2, Eye, EyeOff, MailCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { safeInternalPath } from '@/lib/utils/safe-internal-path'

// Where to go after sign-in, e.g. back to an AI connector's consent page.
function nextPath() {
  return safeInternalPath(new URLSearchParams(window.location.search).get('next'), '/inbox')
}

// Set by /auth/callback and /auth/confirm when a link from an email could not sign the user in.
const LINK_NOTICES: Record<string, string> = {
  auth: 'That link could not sign you in on this device. If you just confirmed your email, it is confirmed: sign in below.',
  confirm: 'This confirmation link has expired or was already used. Sign in below; if your email is not confirmed yet, we will send a new link.',
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const router = useRouter()
  const linkError = useSearchParams().get('error')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [noticeDismissed, setNoticeDismissed] = useState(false)
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent'>('idle')
  const notice = !noticeDismissed && linkError ? LINK_NOTICES[linkError] : undefined

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setUnconfirmed(false)
    setResend('idle')

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error?.code === 'email_not_confirmed') {
      setNoticeDismissed(true)
      setUnconfirmed(true)
      setLoading(false)
    } else if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      router.push(nextPath())
      router.refresh()
    }
  }

  async function handleResend() {
    setResend('sending')
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      setError(error.message)
      setResend('idle')
    } else {
      setResend('sent')
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        // Keep the plain callback URL unless a return path is needed (Supabase redirect allowlist).
        redirectTo: `${window.location.origin}/auth/callback${nextPath() === '/inbox' ? '' : `?next=${encodeURIComponent(nextPath())}`}`,
        scopes: 'https://www.googleapis.com/auth/calendar.events',
      },
    })

    if (error) {
      setError(error.message)
      setGoogleLoading(false)
    }
    // On success the browser navigates to Google — no further action needed here
  }

  return (
    <div className="glass-card w-full max-w-md p-8 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold" style={{ color: 'var(--text-primary)' }}>Welcome back</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--text-tertiary)' }}>Sign in to your workspace</p>
      </div>

      {notice && (
        <div role="status" className="rounded-xl px-4 py-3 text-sm" style={{ background: 'var(--accent-muted)', border: '1px solid rgba(62,207,142,0.25)', color: 'var(--text-secondary)' }}>
          {notice}
        </div>
      )}

      {unconfirmed && (
        <div role="alert" className="rounded-xl px-4 py-3 text-sm flex flex-col gap-2" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)', color: 'var(--text-secondary)' }}>
          <p>Confirm your email first. Open the link we sent to <strong>{email}</strong>, then sign in.</p>
          {resend === 'sent' ? (
            <p className="flex items-center gap-2" style={{ color: 'var(--accent)' }}>
              <MailCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              New link sent. Check your inbox and spam folder.
            </p>
          ) : (
            <button type="button" onClick={handleResend} disabled={resend === 'sending'} className="btn-glass self-start">
              {resend === 'sending' && <Loader2 className="w-4 h-4 animate-spin" />}
              Send the link again
            </button>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          aria-label="Email address"
          className="glass-input"
        />
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            aria-label="Password"
            className="glass-input w-full pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <div className="flex justify-end -mt-1">
          <Link
            href="/reset-password"
            className="text-xs transition-colors"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Forgot password?
          </Link>
        </div>
        <button type="submit" disabled={loading} className="btn-primary mt-1">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Sign in
        </button>
      </form>

      <div className="flex items-center gap-3">
        <div className="flex-1 h-px" style={{ background: 'var(--nav-divider)' }} />
        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or</span>
        <div className="flex-1 h-px" style={{ background: 'var(--nav-divider)' }} />
      </div>

      <button onClick={handleGoogle} disabled={googleLoading} className="btn-glass">
        {googleLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleIcon />}
        Continue with Google
      </button>

      <p className="text-center text-sm" style={{ color: 'var(--text-tertiary)' }}>
        Don&apos;t have an account?{' '}
        <Link href="/register" className="transition-colors" style={{ color: 'var(--text-secondary)' }}>
          Sign up
        </Link>
      </p>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908C16.658 14.013 17.64 11.705 17.64 9.2z"
        fill="#4285F4"
      />
      <path
        d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"
        fill="#34A853"
      />
      <path
        d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"
        fill="#FBBC05"
      />
      <path
        d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"
        fill="#EA4335"
      />
    </svg>
  )
}
