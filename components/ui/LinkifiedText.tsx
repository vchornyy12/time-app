import { Fragment, type ReactNode } from 'react'

// http(s) URLs, and bare www. addresses people type by hand.
const URL_PATTERN = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi
const TRAILING_PUNCTUATION = /[.,;:!?'"]+$/

/** Drop sentence punctuation and an unmatched closing bracket from the end of a match. */
function trimUrl(raw: string): string {
  let url = raw.replace(TRAILING_PUNCTUATION, '')
  for (const [open, close] of [['(', ')'], ['[', ']']] as const) {
    while (url.endsWith(close) && url.split(open).length < url.split(close).length) {
      url = url.slice(0, -1).replace(TRAILING_PUNCTUATION, '')
    }
  }
  return url
}

export type TextPart = { type: 'text'; value: string } | { type: 'link'; value: string; href: string }

/** Split text into plain runs and links. Only http(s) links are produced. */
export function splitLinks(text: string): TextPart[] {
  const parts: TextPart[] = []
  let last = 0
  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index ?? 0
    const url = trimUrl(match[0])
    if (!url || url.toLowerCase() === 'www.') continue
    if (start > last) parts.push({ type: 'text', value: text.slice(last, start) })
    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`
    parts.push({ type: 'link', value: url, href })
    last = start + url.length
  }
  if (last < text.length) parts.push({ type: 'text', value: text.slice(last) })
  return parts
}

/**
 * Renders text with any URLs in it as clickable links that open in a new tab.
 * Clicks on a link don't reach the parent, so a card's click-to-open or
 * click-to-edit isn't triggered when someone follows a link.
 */
export function LinkifiedText({ text }: { text: string }): ReactNode {
  const parts = splitLinks(text)
  if (parts.every((p) => p.type === 'text')) return text

  return parts.map((part, i) =>
    part.type === 'text' ? (
      <Fragment key={i}>{part.value}</Fragment>
    ) : (
      <a
        key={i}
        href={part.href}
        target="_blank"
        rel="noopener noreferrer nofollow"
        className="underline underline-offset-2 [overflow-wrap:anywhere] hover:opacity-80"
        style={{ color: 'var(--accent)' }}
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {part.value}
      </a>
    ),
  )
}
