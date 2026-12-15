import { Suspense } from 'react'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import GamesPageClient from '@/components/Games/GamesPageClient'
import type { Game } from '@/payload-types'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'All Games — Browse & Filter Game Database | KPWiki',
  description:
    'Browse, search, and filter all video games on KPWiki by platform, genre, release year, developer, and IGDB rating.',
}

export default async function GamesPage() {
  const payload = await getPayload({
    config: configPromise,
  })

  const { docs: games } = await payload.find({
    collection: 'games',
    pagination: false,
    depth: 1,
    select: {
      title: true,
      slug: true,
      shortDescription: true,
      developer: true,
      publisher: true,
      franchise: true,
      series: true,
      genres: true,
      platforms: true,
      rating: true,
      releaseDate: true,
      featured: true,
      createdAt: true,
      bannerImage: true,
      bannerUrl: true,
      coverImage: true,
      coverUrl: true,
      cloudinaryPublicId: true,
      screenshots: true,
    },
  })

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080a0f]" />}>
      <GamesPageClient games={games as Game[]} />
    </Suspense>
  )
}
