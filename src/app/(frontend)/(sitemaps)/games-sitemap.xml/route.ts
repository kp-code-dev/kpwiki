import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'

function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://kpwiki.vercel.app')
  const trimmed = raw.replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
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

  const urls = docs
    .filter((game) => Boolean(game?.slug))
    .map((game) => {
      const loc = escapeXml(`${SITE_URL}/games/${game.slug}`)
      const lastmod = game.updatedAt ? new Date(game.updatedAt).toISOString() : dateFallback
      return `<url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`
    })
    .join('')

  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
