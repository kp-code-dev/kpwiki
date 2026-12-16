import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { HomePage } from '@/components/HomePage'
import type { Game } from '@/payload-types'

export const revalidate = 300

const HOME_CARD_SELECT = {
  title: true,
  slug: true,
  rating: true,
  releaseDate: true,
  genres: true,
  developer: true,
  coverUrl: true,
  coverImage: true,
  bannerUrl: true,
  bannerImage: true,
  cloudinaryPublicId: true,
} as const

const GUIDE_GAME_SLUGS = [
  'elden-ring',
  'cyberpunk-2077',
  'god-of-war-ragnarok',
  'gta-v',
]

export default async function Page() {
  const payload = await getPayload({ config: configPromise })

  const [popularRes, topRatedRes, featuredRes, guideGamesRes] = await Promise.all([
    payload.find({
      collection: 'games',
      limit: 7,
      sort: '-curatedScore',
      depth: 1,
      pagination: false,
      select: HOME_CARD_SELECT,
    }),
    payload.find({
      collection: 'games',
      limit: 4,
      sort: '-rating',
      depth: 1,
      pagination: false,
      select: HOME_CARD_SELECT,
    }),
    payload.find({
      collection: 'games',
      where: { featured: { equals: true } },
      limit: 1,
      sort: '-updatedAt',
      depth: 1,
      pagination: false,
      select: HOME_CARD_SELECT,
    }),
    payload.find({
      collection: 'games',
      where: { slug: { in: GUIDE_GAME_SLUGS } },
      limit: 4,
      depth: 1,
      pagination: false,
      select: HOME_CARD_SELECT,
    }),
  ])

  const popularGames = popularRes.docs as Game[]
  const topRatedGames = topRatedRes.docs as Game[]
  const guideGames = guideGamesRes.docs as Game[]
  const featuredGame = (featuredRes.docs[0] as Game) ?? popularGames[0] ?? null

  return (
    <HomePage
      games={popularGames}
      topRatedGames={topRatedGames}
      guideGames={guideGames}
      featuredGame={featuredGame}
    />
  )
}

export { generateMetadata } from './[slug]/page'
