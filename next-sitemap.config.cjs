const rawSiteUrl =
  process.env.NEXT_PUBLIC_SERVER_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://kpwiki.vercel.app')

const trimmedSiteUrl = rawSiteUrl.replace(/\/+$/, '')
const SITE_URL = /^https?:\/\//i.test(trimmedSiteUrl)
  ? trimmedSiteUrl
  : `https://${trimmedSiteUrl}`

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: SITE_URL,
  generateRobotsTxt: true,
  exclude: ['/games-sitemap.xml', '/pages-sitemap.xml', '/*', '/posts/*'],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: '*',
        disallow: '/admin/*',
      },
    ],
    additionalSitemaps: [`${SITE_URL}/pages-sitemap.xml`, `${SITE_URL}/games-sitemap.xml`],
  },
}
