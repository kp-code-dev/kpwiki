import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Gaming Guides, Walkthroughs & Pro Tips | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Walkthroughs',
    title: 'Gaming Guides & Pro Tips',
    subtitle:
      'Master every game step-by-step with boss guides, optimal builds, beginner tips, and 100% checklists.',
    tags: ['Walkthroughs', 'Boss Guides', '100% Checklists'],
  })
}
