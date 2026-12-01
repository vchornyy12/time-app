import type { MetadataRoute } from 'next'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://time24.pro'

/**
 * Public pages only. `lastModified` is the date the page's content last really
 * changed: update it when you edit a page, so search engines can trust it.
 */
const pages: { path: string; lastModified: string; priority: number; changeFrequency: 'monthly' | 'yearly' }[] = [
  { path: '', lastModified: '2026-12-01', priority: 1, changeFrequency: 'monthly' },
  { path: '/integrations/claude-chatgpt', lastModified: '2026-12-01', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/guides/gtd', lastModified: '2026-12-01', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/guides/weekly-review', lastModified: '2026-12-01', priority: 0.8, changeFrequency: 'yearly' },
  { path: '/compare/todoist', lastModified: '2026-12-01', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/compare/things', lastModified: '2026-12-01', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/privacy', lastModified: '2026-12-01', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', lastModified: '2026-12-01', priority: 0.3, changeFrequency: 'yearly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ path, lastModified, priority, changeFrequency }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  }))
}
