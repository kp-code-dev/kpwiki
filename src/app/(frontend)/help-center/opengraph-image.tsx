import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Help Center — Support, Navigation & Wiki Tips | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Help Center',
    title: 'KPWiki Help Center',
    subtitle:
      'Learn how to search games, filter platforms, explore walkthrough guides, and reach our team.',
    tags: ['Navigation Tips', 'Search Guide', 'Support'],
  })
}
