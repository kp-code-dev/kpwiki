import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath } from 'next/cache'
import type { Game } from '../../../payload-types'

function safeRevalidatePath(path: string) {
  try {
    revalidatePath(path)
  } catch {
    // Runs outside Next.js request/server context (e.g. standalone CLI scripts)
  }
}

export const revalidateGame: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context?.disableRevalidate) {
    payload.logger.info('Revalidating games pages')

    safeRevalidatePath('/games')

    if (doc?.slug) {
      safeRevalidatePath(`/games/${doc.slug}`)
    }

    if (previousDoc?.slug && previousDoc.slug !== doc.slug) {
      safeRevalidatePath(`/games/${previousDoc.slug}`)
    }
  }

  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Game> = ({
  doc,
  req: { payload, context },
}) => {
  if (!context?.disableRevalidate) {
    payload.logger.info('Revalidating deleted game')

    safeRevalidatePath('/games')

    if (doc?.slug) {
      safeRevalidatePath(`/games/${doc.slug}`)
    }
  }

  return doc
}