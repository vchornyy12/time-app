import Link from 'next/link'
import { Logo } from '@/components/ui'

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg-page)' }}>
      <div className="max-w-sm flex flex-col items-center gap-5 text-center">
        <Logo size="lg" />
        <h1 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>This page doesn&apos;t exist</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          The link may be old or mistyped.
        </p>
        <div className="flex gap-3">
          <Link href="/" className="btn-primary">Go to the home page</Link>
          <Link href="/inbox" className="btn-glass">Open your Inbox</Link>
        </div>
      </div>
    </main>
  )
}
