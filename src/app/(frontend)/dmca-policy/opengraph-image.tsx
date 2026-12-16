import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'DMCA Policy — Copyright & Takedown Procedures | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Legal',
    title: 'DMCA Copyright Policy',
    subtitle:
      'Review KPWiki copyright compliance and Digital Millennium Copyright Act takedown procedures.',
    tags: ['DMCA', 'Copyright', 'KPWiki Legal'],
  })
}
