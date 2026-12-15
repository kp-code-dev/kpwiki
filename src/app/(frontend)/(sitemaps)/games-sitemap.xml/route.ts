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

  const results = await payload.find({
    collection: 'games',
    overrideAccess: false,
    depth: 0,
    limit: 45000,
    sort: '-curatedScore',
    pagination: false,
    select: {
      slug: true,
      updatedAt: true,
    },
  })

  const sitemap = results.docs
    ? results.docs
        .filter((game) => Boolean(game?.slug))
        .map((game) => ({
          loc: `${SITE_URL}/games/${game.slug}`,
          lastmod: game.updatedAt || dateFallback,
        }))
    : []

  return getServerSideSitemap(sitemap)
}
