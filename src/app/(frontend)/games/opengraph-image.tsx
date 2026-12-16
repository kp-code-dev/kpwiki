import { OG_CONTENT_TYPE, OG_SIZE, createOgImage } from '@/lib/og-card'

export const alt = 'All Games — Browse & Filter Game Database | KPWiki'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return createOgImage({
    badge: 'Game Directory',
    title: 'Browse & Filter All Games',
    subtitle:
      'Search thousands of games by platform, genre, release year, developer, publisher, and curated score.',
    tags: ['Popular Games', 'Top Rated', 'Upcoming Releases'],
  })
}
