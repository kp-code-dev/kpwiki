import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Privacy Policy | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Legal',
    title: 'Privacy Policy',
    subtitle:
      'Understand how KPWiki handles, protects, and respects your privacy while browsing our gaming encyclopedia.',
    tags: ['Privacy', 'Data Protection', 'KPWiki Legal'],
  })
}
