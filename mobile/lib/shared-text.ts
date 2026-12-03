/** What another app shared with time24 (text and links only; files are not accepted). */
export type SharedContent = { text?: string | null; webUrl?: string | null; meta?: { title?: string | null } | null }

const MAX_TITLE = 500

/**
 * Turns shared content into an Inbox title. A shared web page often comes as a
 * bare URL plus a page title: keep both, so the item says what it is and links to it.
 */
export function sharedTitle(content: SharedContent): string {
  const text = (content.text ?? '').trim()
  const url = (content.webUrl ?? '').trim()
  const pageTitle = (content.meta?.title ?? '').trim()
  let title = text || url
  if (pageTitle && url && !title.includes(pageTitle)) title = text && text !== url ? text : `${pageTitle} ${url}`
  title = title.replace(/\s+/g, ' ').trim()
  const chars = Array.from(title)
  if (chars.length <= MAX_TITLE) return title
  // Too long: keep the link (if any) and shorten the text before it.
  if (url && title.includes(url)) {
    const room = MAX_TITLE - Array.from(url).length - 2
    const rest = Array.from(title.replace(url, '').trim()).slice(0, Math.max(room, 0)).join('').trim()
    return rest ? `${rest}… ${url}` : Array.from(url).slice(0, MAX_TITLE).join('')
  }
  return chars.slice(0, MAX_TITLE - 1).join('') + '…'
}
