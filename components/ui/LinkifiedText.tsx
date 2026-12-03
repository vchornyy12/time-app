import { Fragment, type ReactNode } from 'react'
import { splitLinks } from '@/lib/text/links'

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
