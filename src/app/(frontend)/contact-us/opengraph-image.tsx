import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Contact Us — Request Games, Guides & Support | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Support',
    title: 'Contact KPWiki',
    subtitle:
      'Request new games, suggest walkthrough guides, report data corrections, or reach our editorial team.',
    tags: ['Game Requests', 'Guide Suggestions', 'Support'],
  })
}
