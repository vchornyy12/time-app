import Link from 'next/link'
import { Logo } from '@/components/ui'
import { CookieSettingsButton } from '@/components/consent/CookieConsent'
import { CONTROLLER, PRIVACY_EMAIL, LEGAL_EFFECTIVE_DATE } from '@/lib/legal/controller'

/** Page frame and building blocks shared by the Privacy Policy and the Terms of Service. */

export function LegalShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#181715] text-stone-100" style={{ '--text-primary': '#f5f5f4' } as React.CSSProperties}>
      <header className="sticky top-0 z-50 bg-[#181715] border-b border-white/10">
        <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/"><Logo size="md" /></Link>
          <Link href="/" className="text-sm text-stone-400 hover:text-stone-100 transition-colors">← Back to Home</Link>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-stone-100 mb-3">{title}</h1>
          <p className="text-sm text-stone-400">Effective date: {LEGAL_EFFECTIVE_DATE}</p>
        </div>
        <div className="flex flex-col gap-10 text-stone-300 leading-relaxed">{children}</div>
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-stone-400">
          <Link href="/privacy" className="hover:text-stone-100">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-stone-100">Terms of Service</Link>
          <CookieSettingsButton className="hover:text-stone-100" />
          <span>{CONTROLLER.name} · {PRIVACY_EMAIL}</span>
        </div>
      </main>
    </div>
  )
}

export function Section({ title, id, children }: { title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="flex flex-col gap-4 scroll-mt-20">
      <h2 className="text-xl font-semibold text-stone-100">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  )
}

export function Subsection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-base font-medium text-stone-200">{title}</h3>
      {children}
    </div>
  )
}

export function Code({ children }: { children: React.ReactNode }) {
  return <code className="text-[#3ECF8E] bg-white/5 px-1 py-0.5 rounded text-sm break-all">{children}</code>
}

export function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto -mx-1">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col" className="text-left font-medium text-stone-200 px-2 py-2 border-b border-white/10">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="align-top">
              {r.map((c, i) => <td key={i} className="px-2 py-2 border-b border-white/5 text-stone-400">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
