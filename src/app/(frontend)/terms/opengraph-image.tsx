import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Terms of Service | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Legal',
    title: 'Terms of Service',
    subtitle:
      'Review the terms governing your access to and use of the KPWiki gaming database and guides.',
    tags: ['Terms', 'Usage Guidelines', 'KPWiki Legal'],
  })
}
