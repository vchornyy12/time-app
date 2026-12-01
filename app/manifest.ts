import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'time24 — GTD task manager',
    short_name: 'time24',
    description: 'A free Getting Things Done task manager that works with Claude and ChatGPT.',
    start_url: '/inbox',
    display: 'standalone',
    background_color: '#181715',
    theme_color: '#181715',
    icons: [
      { src: '/icon', sizes: '512x512', type: 'image/png' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  }
}
