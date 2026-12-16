import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Search KPWiki | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Search',
    title: 'Search Games & Guides',
    subtitle:
      'Find any game, franchise, developer, or walkthrough across the KPWiki database.',
    tags: ['Instant Search', 'Games', 'Guides'],
  })
}
