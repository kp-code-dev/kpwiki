import type { Metadata } from 'next'

import type { Media, Page, Post, Config } from '../payload-types'

import {
  DEFAULT_OG_DESCRIPTION,
  DEFAULT_OG_TITLE,
  mergeOpenGraph,
  resolveOgImage,
  toAbsoluteUrl,
} from './mergeOpenGraph'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | string | null): string => {
  return resolveOgImage(image as Media | string | null | undefined)
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args

  const ogImage = getImageURL(doc?.meta?.image)

  const title = doc?.meta?.title ? `${doc.meta.title} | KPWiki` : DEFAULT_OG_TITLE
  const description = doc?.meta?.description || DEFAULT_OG_DESCRIPTION

  const rawSlug = Array.isArray(doc?.slug) ? doc.slug.join('/') : doc?.slug
  const path = !rawSlug || rawSlug === 'home' ? '/' : `/${rawSlug.replace(/^\/+/, '')}`
  const url = toAbsoluteUrl(path) || '/'

  return {
    title,
    description,
    openGraph: mergeOpenGraph({
      description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      title,
      url,
    }),
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  }
}
