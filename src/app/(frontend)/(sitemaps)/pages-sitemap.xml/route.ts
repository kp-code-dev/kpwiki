import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const rawSiteUrl =
      process.env.NEXT_PUBLIC_SERVER_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : 'https://kpwiki.vercel.app')
    const trimmedSiteUrl = rawSiteUrl.replace(/\/+$/, '')
    const SITE_URL = /^https?:\/\//i.test(trimmedSiteUrl)
      ? trimmedSiteUrl
      : `https://${trimmedSiteUrl}`

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const dateFallback = new Date().toISOString()

    const defaultSitemap = [
      {
        loc: `${SITE_URL}/`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/games`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/platforms`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/guides`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/about`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/faqs`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/help-center`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/contact-us`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/privacy-policy`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/terms`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/dmca-policy`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/sitemap`,
        lastmod: dateFallback,
      },
      {
        loc: `${SITE_URL}/search`,
        lastmod: dateFallback,
      },
    ]

    const defaultLocs = new Set(defaultSitemap.map((item) => item.loc))

    const sitemap = results.docs
      ? results.docs
          .filter((page) => Boolean(page?.slug))
          .map((page) => {
            return {
              loc: page?.slug === 'home' ? `${SITE_URL}/` : `${SITE_URL}/${page?.slug}`,
              lastmod: page.updatedAt || dateFallback,
            }
          })
          .filter((item) => !defaultLocs.has(item.loc))
      : []

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
