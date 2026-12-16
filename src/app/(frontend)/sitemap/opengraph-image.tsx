import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'Sitemap — Complete Website Directory | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Directory',
    title: 'KPWiki Sitemap',
    subtitle:
      'Explore the complete structure of KPWiki across Games, Platforms, Guides, FAQs, and Legal pages.',
    tags: ['HTML Sitemap', 'XML Sitemaps', 'Site Structure'],
  })
}
