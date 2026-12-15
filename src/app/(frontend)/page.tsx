import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { HomePage } from '@/components/HomePage'

export const revalidate = 60

export default async function Page() {
  const payload = await getPayload({ config: configPromise })

  // Fetch top curated games and the featured Game of the Week in parallel
  const [{ docs: games }, { docs: featuredDocs }] = await Promise.all([
    payload.find({
      collection: 'games',
      limit: 50,
      sort: '-curatedScore',
      depth: 1,
    }),
    payload.find({
      collection: 'games',
      where: { featured: { equals: true } },
      limit: 1,
      sort: '-updatedAt',
      depth: 1,
    }),
  ])

  // Featured game = game with featured=true, else first game
  const featuredGame = featuredDocs[0] ?? games[0] ?? null

  return <HomePage games={games} featuredGame={featuredGame} />
}

export { generateMetadata } from './[slug]/page'
