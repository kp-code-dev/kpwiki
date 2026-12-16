import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getPayload, type Where } from 'payload'
import configPromise from '@payload-config'

import type { Game } from '@/payload-types'
import GamesPageClient from '@/components/Games/GamesPageClient'
import { GamesCatalogSkeleton } from '@/components/Skeletons/PageSkeletons'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'All Games — Browse & Filter Game Database | KPWiki',
  description:
    'Browse, search, and filter all video games on KPWiki by platform, genre, release year, developer, and IGDB rating.',
  path: '/games',
})

const PAGE_SIZE = 50

const CARD_SELECT = {
  title: true,
  slug: true,
  shortDescription: true,
  developer: true,
  publisher: true,
  genres: true,
  platforms: true,
  rating: true,
  releaseDate: true,
  featured: true,
  curatedScore: true,
  bannerUrl: true,
  coverUrl: true,
  posterUrl: true,
  posterImage: true,
  cloudinaryPublicId: true,
  screenshots: true,
} as const

function getParam(
  raw: string | string[] | undefined,
): string {
  if (Array.isArray(raw)) return raw[0] ?? ''
  return raw ?? ''
}

function getListParam(raw: string | string[] | undefined): string[] {
  const val = getParam(raw)
  if (!val) return []
  return val
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function GamesPage({ searchParams }: PageProps) {
  const params = await searchParams

  const rawPage = Number(getParam(params.page) || '1')
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1

  const q = getParam(params.q).trim()
  const category = getParam(params.category) || 'all'
  const platforms = getListParam(params.platform)
  const genres = getListParam(params.genre)
  const sortParam = getParam(params.sort) || 'curated'
  const year = getParam(params.year).trim()
  const minRating = getParam(params.minRating).trim()
  const developer = getParam(params.developer).trim()
  const publisher = getParam(params.publisher).trim()
  const featuredOnly = getParam(params.featured) === 'true'

  const conditions: Where[] = []

  if (q) {
    conditions.push({
      title: {
        contains: q,
      },
    })
  }

  if (platforms.length > 0) {
    conditions.push({
      platforms: {
        in: platforms,
      },
    })
  }

  if (genres.length > 0) {
    conditions.push({
      or: genres.map((genre) => ({
        genres: {
          contains: genre === 'RPG' ? 'Role-playing' : genre,
        },
      })),
    })
  }

  if (category === 'popular') {
    conditions.push({
      curatedScore: {
        greater_than_equal: 80,
      },
    })
  } else if (category === 'top-rated') {
    conditions.push({
      rating: {
        greater_than_equal: 8.8,
      },
    })
  } else if (category === 'upcoming') {
    conditions.push({
      releaseDate: {
        greater_than: new Date().toISOString(),
      },
    })
  }

  if (year && /^\d{4}$/.test(year)) {
    const yearNum = Number(year)
    conditions.push({
      releaseDate: {
        greater_than_equal: `${yearNum}-01-01T00:00:00.000Z`,
      },
    })
    conditions.push({
      releaseDate: {
        less_than_equal: `${yearNum}-12-31T23:59:59.999Z`,
      },
    })
  }

  if (minRating && !Number.isNaN(Number(minRating))) {
    conditions.push({
      rating: {
        greater_than_equal: Number(minRating),
      },
    })
  }

  if (developer) {
    conditions.push({
      developer: {
        contains: developer,
      },
    })
  }

  if (publisher) {
    conditions.push({
      publisher: {
        contains: publisher,
      },
    })
  }

  if (featuredOnly) {
    conditions.push({
      featured: {
        equals: true,
      },
    })
  }

  const where: Where | undefined = conditions.length > 0 ? { and: conditions } : undefined

  const sortMap: Record<string, string> = {
    curated: '-curatedScore',
    rating: '-rating',
    newest: '-releaseDate',
    oldest: 'releaseDate',
    title: 'title',
    recent: '-updatedAt',
  }
  const sort = sortMap[sortParam] || '-curatedScore'

  const baseConditions: Where[] = [...conditions]

  // Keep clean cover-art cards prioritized on default curated & popular views
  if ((sortParam === 'curated' || category === 'popular') && !q) {
    baseConditions.push({
      and: [
        { coverUrl: { exists: true } },
        { coverUrl: { not_equals: '' } },
      ],
    })
  }

  const effectiveWhere: Where | undefined =
    baseConditions.length > 0 ? { and: baseConditions } : undefined

  let games: Game[] = []
  let totalDocs = 0
  let totalPages = 1
  let currentPage = page
  let featuredGame: Game | null = null
  let fetchError: string | null = null

  try {
    const payload = await getPayload({ config: configPromise })

    const [initialGamesRes, featuredRes] = await Promise.all([
      payload.find({
        collection: 'games',
        where: effectiveWhere,
        sort,
        limit: PAGE_SIZE,
        page,
        depth: 1,
        select: CARD_SELECT,
      }),
      payload.find({
        collection: 'games',
        where: {
          and: [
            ...(effectiveWhere?.and || []),
            { featured: { equals: true } },
          ],
        },
        sort,
        limit: 1,
        depth: 1,
        select: CARD_SELECT,
      }),
    ])

    let gamesRes = initialGamesRes
    const safeTotalPages = Math.max(1, gamesRes.totalPages || 1)
    if (page > safeTotalPages && gamesRes.totalDocs > 0) {
      gamesRes = await payload.find({
        collection: 'games',
        where: effectiveWhere,
        sort,
        limit: PAGE_SIZE,
        page: safeTotalPages,
        depth: 1,
        select: CARD_SELECT,
      })
    }

    games = gamesRes.docs as Game[]
    totalDocs = gamesRes.totalDocs
    totalPages = Math.max(1, gamesRes.totalPages || 1)
    currentPage = Math.min(gamesRes.page || page, totalPages)
    featuredGame = (featuredRes.docs[0] as Game) ?? games[0] ?? null
  } catch (err) {
    console.error('[/games] Failed to load games from MongoDB:', err)
    fetchError =
      'Unable to load games from the database right now. Please try again in a moment.'
  }

  return (
    <Suspense fallback={<GamesCatalogSkeleton />}>
      <GamesPageClient
        games={games}
        totalDocs={totalDocs}
        totalPages={totalPages}
        currentPage={currentPage}
        featuredGame={featuredGame}
        error={fetchError}
      />
    </Suspense>
  )
}
