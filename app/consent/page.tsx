import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/ui'
import { acceptTerms, declineTerms } from '@/lib/actions/consent'

export const metadata: Metadata = {
  title: 'Review our terms',
  robots: { index: false, follow: false },
}

export default async function ConsentPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const { next, error } = await searchParams

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: 'var(--bg-page)' }}>
      <div className="w-full max-w-md flex flex-col items-center gap-6">
        <Logo size="lg" />
        <form action={acceptTerms} className="glass-card w-full p-8 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
              Before you continue
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              We updated our Terms of Service and Privacy Policy on 1 December 2026. They now
              explain the Claude and ChatGPT connector, messaging integrations, how long we keep
              data, and how to export it. Please read them and confirm to keep using time24.
            </p>
          </div>

          {error === 'required' && (
            <p role="alert" className="text-sm text-[var(--danger-text)]">
              Tick the box to continue, or sign out.
            </p>
          )}

          <input type="hidden" name="next" value={next ?? '/inbox'} />
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="agree"
              required
              className="mt-0.5 h-4 w-4 rounded border accent-[#3ECF8E] cursor-pointer shrink-0"
            />
            <span className="text-sm leading-snug" style={{ color: 'var(--text-secondary)' }}>
              I am at least 16 years old and I agree to the{' '}
              <Link href="/terms" target="_blank" className="underline">Terms of Service</Link> and the{' '}
              <Link href="/privacy" target="_blank" className="underline">Privacy Policy</Link>.
            </span>
          </label>

          <button type="submit" className="btn-primary">Agree and continue</button>
          <button
            type="submit"
            formAction={declineTerms}
            formNoValidate
            className="text-sm underline self-center"
            style={{ color: 'var(--text-muted)' }}
          >
            Sign out instead
          </button>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Don&apos;t want an account any more? Sign in, then delete it in Settings, or email{' '}
            <a href="mailto:privacy@time24.pro" className="underline">privacy@time24.pro</a>.
          </p>
        </form>
      </div>
    </div>
  )
}
