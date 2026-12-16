import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'About KPWiki — Our Mission, Team & Gaming Encyclopedia'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'About Us',
    title: 'About KPWiki',
    subtitle:
      'Built for gamers, by gamers — discover our mission, live database stats, and editorial team.',
    tags: ['Accurate Info', 'IGDB Powered', 'Community Driven'],
  })
}
