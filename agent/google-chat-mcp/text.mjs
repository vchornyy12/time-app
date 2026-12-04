// Pure helpers that turn Chat API message fields into plain text an agent can read.
// No network: names for mentions are passed in.

const USER_TAG = /<chat-user data-user="(users\/[^"]+)"><\/chat-user>/g
const EMOJI_TAG = /<chat-emoji data-emoji-name="([^"]*)"><\/chat-emoji>/g
// formattedText escapes Markdown characters with a backslash ("Вітаю\!").
const MD_ESCAPE = /\\([\\`*_{}[\]()#+\-.!|<>~])/g

/** User IDs mentioned in the formatted text, in order, without duplicates. */
export function mentionedUsers(text) {
  return [...new Set([...(text || '').matchAll(USER_TAG)].map((m) => m[1]))]
}

/**
 * Replaces mention tags with "@Name" (names maps users/ID to a display name; "users/all" is "@all"),
 * custom emoji tags with their ":name:", and drops Markdown escapes.
 */
export function cleanText(text, names = new Map()) {
  return (text || '')
    .replace(USER_TAG, (_, id) => (id === 'users/all' ? '@all' : `@${names.get(id) || id}`))
    .replace(EMOJI_TAG, (_, name) => name)
    .replace(MD_ESCAPE, '$1')
    .trim()
}

/** Header and text widgets of cardsV2, which bots use instead of message text. */
export function cardText(message) {
  const parts = []
  for (const { card } of message.cardsV2 || []) {
    if (!card) continue
    if (card.header?.title) parts.push(card.header.title)
    if (card.header?.subtitle) parts.push(card.header.subtitle)
    for (const section of card.sections || []) {
      if (section.header) parts.push(section.header)
      for (const w of section.widgets || []) {
        const t = w.textParagraph?.text || w.decoratedText?.text
        if (t) parts.push(t.replace(/<[^>]+>/g, ''))
      }
    }
  }
  return parts.join('\n').trim()
}

/**
 * Space filter for muted conversations: an entry matches the space ID ("spaces/XXXX" or "XXXX")
 * or a case-insensitive part of its title.
 */
export function isExcluded(entries, spaceName, title) {
  if (!entries?.length) return false
  const id = spaceName.replace(/^spaces\//, '')
  const lowered = (title || '').toLowerCase()
  return entries.some((raw) => {
    const e = String(raw).trim()
    if (!e) return false
    if (e === spaceName || e === id) return true
    return lowered.includes(e.toLowerCase())
  })
}
