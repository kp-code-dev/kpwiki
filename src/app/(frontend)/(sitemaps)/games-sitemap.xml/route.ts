import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'

export const revalidate = 3600

function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://kpwiki.vercel.app')
  const trimmed = raw.replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

export async function GET() {
  const payload = await getPayload({ config })
  const SITE_URL = getSiteUrl()
  const dateFallback = new Date().toISOString()

  const GameModel = (payload.db as any).collections?.['games']

  let docs: Array<{ slug?: string | null; updatedAt?: Date | string | null }> = []

  if (GameModel?.find) {
    docs = await GameModel.find(
      { slug: { $exists: true, $ne: '' } },
      { slug: 1, updatedAt: 1 },
    )
      .limit(45000)
      .lean()
  } else {
    const results = await payload.find({
      collection: 'games',
      overrideAccess: false,
      depth: 0,
      limit: 45000,
      sort: 'slug',
      pagination: false,
      select: {
        slug: true,
        updatedAt: true,
      },
    })
    docs = results.docs
  }

  const sitemap = docs
    .filter((game) => Boolean(game?.slug))
    .map((game) => ({
      loc: `${SITE_URL}/games/${game.slug}`,
      lastmod: game.updatedAt ? new Date(game.updatedAt).toISOString() : dateFallback,
    }))

  return getServerSideSitemap(sitemap)
}
