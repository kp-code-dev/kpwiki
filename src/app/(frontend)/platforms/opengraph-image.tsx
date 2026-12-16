import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Gaming Platforms — PC, PlayStation, Xbox, Switch & Mobile | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Platforms',
    title: 'Browse Games by Platform',
    subtitle:
      'Explore titles across PC, PlayStation 5, PlayStation 4, Xbox Series X|S, Nintendo Switch, and Mobile.',
    tags: ['PC & Console', 'Switch', 'Android & iOS'],
  })
}
