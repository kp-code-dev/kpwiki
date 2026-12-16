import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Frequently Asked Questions (FAQs) | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Knowledge Base',
    title: 'Frequently Asked Questions',
    subtitle:
      'Find answers about KPWiki, IGDB metadata accuracy, game requests, and platform policies.',
    tags: ['General', 'Games & Data', 'Policies'],
  })
}
