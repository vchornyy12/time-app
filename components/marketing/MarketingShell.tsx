import Link from 'next/link'
import type { ReactNode } from 'react'
import { Logo } from '@/components/ui/Logo'

// Shared frame for public content pages (guides, comparisons, integrations).
// Server Component only: no client JS. Colours come from the theme tokens in
// app/globals.css, so the pages follow the visitor's light or dark theme.

const NAV_LINKS = [
  { href: '/guides/gtd', label: 'Guides' },
  { href: '/compare/todoist', label: 'Compare' },
  { href: '/integrations/claude-chatgpt', label: 'Claude & ChatGPT' },
]

const FOOTER_GROUPS = [
  {
    title: 'Guides',
    links: [
      { href: '/guides/gtd', label: 'What is GTD?' },
      { href: '/guides/weekly-review', label: 'GTD Weekly Review' },
    ],
  },
  {
    title: 'Compare',
    links: [
      { href: '/compare/todoist', label: 'time24 vs Todoist' },
      { href: '/compare/things', label: 'time24 vs Things 3' },
    ],
  },
  {
    title: 'Product',
    links: [
      { href: '/integrations/claude-chatgpt', label: 'Claude & ChatGPT connector' },
      { href: '/register', label: 'Create a free account' },
      { href: '/login', label: 'Sign in' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { href: '/privacy', label: 'Privacy Policy' },
      { href: '/terms', label: 'Terms of Service' },
    ],
  },
]

const navLink =
  'inline-flex min-h-11 items-center text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors'

function MarketingHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-subtle)] bg-[var(--bg-page)]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="time24 home"
          className="inline-flex min-h-14 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]"
        >
          <Logo size="md" />
        </Link>
        <div className="flex items-center gap-4 md:order-last">
          <Link href="/login" className={navLink}>
            Sign in
          </Link>
          <Link
            href="/register"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-4 text-sm font-medium text-black transition-colors hover:bg-[var(--accent-hover)]"
          >
            Get started
          </Link>
        </div>
        <nav aria-label="Main" className="order-last w-full md:order-none md:w-auto md:flex-1">
          <ul className="-mt-1 flex flex-wrap gap-x-5 pb-1 md:mt-0 md:pb-0">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={navLink}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

function MarketingFooter() {
  return (
    <footer className="mt-16 border-t border-[var(--border-subtle)]">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-5">
        <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
          <Link href="/" aria-label="time24 home" className="self-start">
            <Logo size="sm" />
          </Link>
          <p className="text-xs leading-relaxed text-[var(--text-tertiary)]">
            A free Getting Things Done task manager.
          </p>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              {group.title}
            </p>
            <ul className="flex flex-col">
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-flex min-h-11 items-center text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto max-w-5xl px-4 pb-8 text-xs text-[var(--text-tertiary)] sm:px-6">
        &copy; {new Date().getFullYear()} time24. All rights reserved. Getting Things Done&reg; and
        GTD&reg; are registered trademarks of the David Allen Company; time24 is not affiliated
        with it.
      </p>
    </footer>
  )
}

export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--bg-page)] text-[var(--text-primary)]">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to content
      </a>
      <MarketingHeader />
      <main id="content">{children}</main>
      <MarketingFooter />
    </div>
  )
}
