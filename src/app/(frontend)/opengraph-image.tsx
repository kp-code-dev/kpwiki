import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'KPWiki — Your Ultimate Game Database'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Game Encyclopedia',
    title: 'Your Ultimate Game Database',
    subtitle:
      'Explore storylines, IGDB ratings, platforms, screenshots, and step-by-step walkthrough guides.',
    tags: ['50,000+ Games', '8+ Platforms', 'Walkthrough Guides'],
  })
}
