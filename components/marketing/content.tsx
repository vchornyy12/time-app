import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'

// Building blocks for the public content pages: readable article typography,
// breadcrumbs, FAQ and JSON-LD helpers. Server Components only.

export const SITE_URL = 'https://time24.pro'
export const PUBLISHED = '2026-12-01'
export const MODIFIED = '2026-12-01'

const AUTHOR = { '@type': 'Person', name: 'Volodymyr Chornyi', url: 'https://github.com/vchornyy12' }
const PUBLISHER = {
  '@type': 'Organization',
  name: 'time24',
  url: SITE_URL,
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/og.png` },
}

/** Page metadata: absolute title (no "| time24" suffix added), canonical, Open Graph and Twitter. */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      siteName: 'time24',
      url: `${SITE_URL}${path}`,
      title,
      description,
      locale: 'en_US',
      publishedTime: PUBLISHED,
      modifiedTime: MODIFIED,
      authors: ['Volodymyr Chornyi'],
      images: [{ url: '/og.png', width: 1200, height: 630, alt: 'time24 — GTD task manager' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
  }
}

export type Crumb = { name: string; path: string }
export type Faq = { q: string; a: string }

export function articleLd({ path, headline, description }: { path: string; headline: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    url: `${SITE_URL}${path}`,
    mainEntityOfPage: `${SITE_URL}${path}`,
    inLanguage: 'en',
    datePublished: PUBLISHED,
    dateModified: MODIFIED,
    author: AUTHOR,
    publisher: PUBLISHER,
    image: `${SITE_URL}/og.png`,
  }
}

export function breadcrumbLd(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  }
}

export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function JsonLd({ data }: { data: object[] }) {
  // JSON-LD is data, not script: CSP does not execute it. Escape "<" so text can't close the tag.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-[var(--text-tertiary)]">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={c.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-[var(--text-secondary)]">
                  {c.name}
                </span>
              ) : (
                <>
                  <Link href={c.path} className="inline-flex min-h-11 items-center hover:text-[var(--text-primary)]">
                    {c.name}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Article column with a readable line length (~70ch). */
export function Article({ children }: { children: ReactNode }) {
  return <article className="mx-auto max-w-[70ch] px-4 pt-6 sm:px-6 sm:pt-10">{children}</article>
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)]">{children}</p>
  )
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{children}</h1>
}

export function Byline({ checked }: { checked?: string }) {
  return (
    <p className="mt-3 text-sm text-[var(--text-tertiary)]">
      By{' '}
      <a href="https://github.com/vchornyy12" className="underline underline-offset-2 hover:text-[var(--text-primary)]">
        Volodymyr Chornyi
      </a>
      {' · '}
      <time dateTime={MODIFIED}>Updated 1 December 2026</time>
      {checked ? ` · ${checked}` : null}
    </p>
  )
}

/** The answer-first opening paragraph. */
export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-6 text-lg leading-relaxed text-[var(--text-secondary)]">{children}</p>
}

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mt-12 scroll-mt-28 text-2xl font-bold leading-snug">
      {children}
    </h2>
  )
}

export function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 text-lg font-semibold">{children}</h3>
}

export function P({ children }: { children: ReactNode }) {
  return <p className="mt-4 leading-relaxed text-[var(--text-secondary)]">{children}</p>
}

export function UL({ children }: { children: ReactNode }) {
  return (
    <ul className="mt-4 flex list-disc flex-col gap-2 pl-6 leading-relaxed text-[var(--text-secondary)] marker:text-[var(--accent-text)]">
      {children}
    </ul>
  )
}

export function OL({ children }: { children: ReactNode }) {
  return (
    <ol className="mt-4 flex list-decimal flex-col gap-3 pl-6 leading-relaxed text-[var(--text-secondary)] marker:font-semibold marker:text-[var(--accent-text)]">
      {children}
    </ol>
  )
}

export function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-[var(--text-primary)]">{children}</strong>
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const cls =
    'font-medium text-[var(--accent-text)] underline decoration-[var(--accent-border)] underline-offset-2 hover:decoration-[var(--accent-text)]'
  if (href.startsWith('http')) {
    return (
      <a href={href} className={cls} rel="noopener">
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  )
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--text-primary)]">
      {children}
    </code>
  )
}

/** A bordered box for summaries, key facts or "in time24" notes. */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="mt-6 rounded-xl border border-[var(--border-subtle)] border-l-4 border-l-[var(--accent)] bg-[var(--bg-surface)] p-4 sm:p-5">
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className="text-[var(--text-secondary)] leading-relaxed [&>*:first-child]:mt-0">{children}</div>
    </aside>
  )
}

/** Simple responsive comparison/data table. Scrolls inside its own box on narrow screens. */
export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-[var(--border-subtle)]">
      <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-[var(--bg-surface)]">
          <tr>
            {head.map((h, i) => (
              <th key={h || i} scope="col" className="px-3 py-2.5 font-semibold text-[var(--text-primary)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r} className="border-t border-[var(--border-subtle)] align-top">
              {row.map((cell, c) =>
                c === 0 ? (
                  <th key={c} scope="row" className="px-3 py-2.5 font-medium text-[var(--text-primary)]">
                    {cell}
                  </th>
                ) : (
                  <td key={c} className="px-3 py-2.5 text-[var(--text-secondary)]">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="mt-4 flex flex-col divide-y divide-[var(--border-subtle)]">
      {faqs.map((f) => (
        <div key={f.q} className="py-4">
          <h3 className="font-semibold">{f.q}</h3>
          <p className="mt-2 leading-relaxed text-[var(--text-secondary)]">{f.a}</p>
        </div>
      ))}
    </div>
  )
}

export function RelatedLinks({ links }: { links: { href: string; label: string; note: string }[] }) {
  return (
    <section aria-labelledby="related" className="mt-12">
      <h2 id="related" className="text-xl font-bold">
        Keep reading
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="block h-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-border)]"
            >
              <span className="font-semibold text-[var(--text-primary)]">{l.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-[var(--text-tertiary)]">{l.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function SignupCta({ title, text }: { title: string; text: string }) {
  return (
    <section
      aria-labelledby="cta"
      className="mt-12 flex flex-col items-start gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
    >
      <h2 id="cta" className="text-2xl font-bold">
        {title}
      </h2>
      <p className="leading-relaxed text-[var(--text-secondary)]">{text}</p>
      <Link
        href="/register"
        className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-6 text-sm font-semibold text-black transition-colors hover:bg-[var(--accent-hover)]"
      >
        Create a free account
      </Link>
      <p className="text-xs text-[var(--text-tertiary)]">Free during beta. No credit card required.</p>
    </section>
  )
}
