import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { HomePage } from '@/components/HomePage'

export const revalidate = 60

export default async function Page() {
  const payload = await getPayload({ config: configPromise })

  // Fetch all games (limit 50, sorted by newest)
  const { docs: games } = await payload.find({
    collection: 'games',
    limit: 50,
    sort: '-createdAt',
    depth: 1,
  })

  // Featured game = first game with featured=true, else first game
  const featuredGame =
    (games.find((g) => g.featured === true) ?? games[0]) || null

  return <HomePage games={games} featuredGame={featuredGame} />
}

export { generateMetadata } from './[slug]/page'
