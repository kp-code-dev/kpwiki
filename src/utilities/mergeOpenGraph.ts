import type { Metadata } from 'next'

export const SITE_URL = (() => {
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://kpwiki.vercel.app')
  const trimmed = raw.replace(/\/+$/, '')
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
})()

export const DEFAULT_OG_TITLE = 'KPWiki — Your Ultimate Game Database'
export const DEFAULT_OG_DESCRIPTION =
  'Explore thousands of video games, storylines, IGDB ratings, platforms, screenshots, and walkthrough guides on KPWiki.'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.png`

export function toAbsoluteUrl(pathOrUrl?: string | null): string | null {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') return null
  const trimmed = pathOrUrl.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (trimmed.startsWith('//')) return `https:${trimmed}`
  return `${SITE_URL}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`
}

type MediaLike =
  | string
  | {
      url?: string | null
      sizes?: {
        og?: { url?: string | null } | null
      } | null
    }
  | null
  | undefined

export function resolveOgImage(media?: MediaLike): string {
  if (typeof media === 'string') {
    return toAbsoluteUrl(media) || DEFAULT_OG_IMAGE
  }
  if (media && typeof media === 'object') {
    const candidate = media.sizes?.og?.url || media.url
    return toAbsoluteUrl(candidate) || DEFAULT_OG_IMAGE
  }
  return DEFAULT_OG_IMAGE
}

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  description: DEFAULT_OG_DESCRIPTION,
  images: [
    {
      url: DEFAULT_OG_IMAGE,
      width: 1200,
      height: 630,
      alt: DEFAULT_OG_TITLE,
    },
  ],
  siteName: 'KPWiki',
  title: DEFAULT_OG_TITLE,
  url: SITE_URL,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  image?: MediaLike
  type?: 'website' | 'article'
}): Metadata {
  const url = toAbsoluteUrl(path) || SITE_URL
  const ogImage = resolveOgImage(image)

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type,
      siteName: 'KPWiki',
      title,
      description,
      url,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}
