import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://time24.pro'
  return {
    sitemap: `${baseUrl}/sitemap.xml`,
    rules: {
      userAgent: '*',
      allow: ['/', '/privacy', '/terms'],
      disallow: ['/inbox', '/next-actions', '/waiting-for', '/calendar', '/someday', '/notes', '/trash', '/projects', '/weekly-review', '/analytics', '/settings', '/logbook', '/clarity', '/oauth/', '/api/', '/auth/'],
    },
  }
}
