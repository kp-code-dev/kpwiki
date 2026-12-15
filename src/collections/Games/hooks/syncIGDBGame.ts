import type { CollectionBeforeChangeHook } from 'payload'
import { fetchIGDBGameDetails, slugify } from '../../../utilities/igdb'

export const syncIGDBGame: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req: { context, payload },
}) => {
  // Auto-generate slug from title if missing
  if (!data.slug && data.title) {
    data.slug = slugify(data.title)
  }

  // Skip when importing in bulk via script or explicitly disabled
  if (context?.skipIGDBSync) {
    return data
  }

  const igdbIdChanged =
    data.igdbId && (!originalDoc?.igdbId || Number(data.igdbId) !== Number(originalDoc.igdbId))
  const forceSync = Boolean(data.syncFromIGDB)
  const isNewWithoutDetails =
    !originalDoc &&
    !data.bannerUrl &&
    !data.coverUrl &&
    !data.shortDescription &&
    Boolean(data.igdbId || data.title || data.slug)

  if (!forceSync && !igdbIdChanged && !isNewWithoutDetails) {
    return data
  }

  try {
    const igdb = await fetchIGDBGameDetails({
      igdbId: data.igdbId ?? originalDoc?.igdbId,
      slug: !data.igdbId ? data.slug || originalDoc?.slug : undefined,
      title: !data.igdbId ? data.title || originalDoc?.title : undefined,
    })

    if (igdb) {
      payload.logger.info(
        `[IGDB] Auto-populated game details for "${igdb.title}" (#${igdb.igdbId})`,
      )

      data.igdbId = data.igdbId || igdb.igdbId
      data.title = data.title || igdb.title
      data.slug = data.slug || igdb.slug

      const overwrite = forceSync || igdbIdChanged

      if (overwrite || !data.bannerUrl) {
        data.bannerUrl = igdb.bannerUrl ?? data.bannerUrl
      }
      if (overwrite || !data.coverUrl) {
        data.coverUrl = igdb.coverUrl ?? data.coverUrl
      }
      if (overwrite || !data.screenshots?.length) {
        data.screenshots = igdb.screenshots.length > 0 ? igdb.screenshots : data.screenshots
      }
      if (overwrite || !data.shortDescription) {
        data.shortDescription = igdb.shortDescription ?? data.shortDescription
      }
      if (overwrite || !data.storyline) {
        data.storyline = igdb.storyline ?? data.storyline
      }
      if (overwrite || !data.description) {
        data.description = igdb.description ?? data.description
      }
      if (overwrite || !data.releaseDate) {
        data.releaseDate = igdb.releaseDate ?? data.releaseDate
      }
      if (overwrite || !data.developer) {
        data.developer = igdb.developer ?? data.developer
      }
      if (overwrite || !data.publisher) {
        data.publisher = igdb.publisher ?? data.publisher
      }
      if (overwrite || !data.franchise) {
        data.franchise = igdb.franchise ?? data.franchise
      }
      if (overwrite || !data.series) {
        data.series = igdb.series ?? data.series
      }
      if (overwrite || !data.platforms?.length) {
        data.platforms = igdb.platforms.length > 0 ? igdb.platforms : data.platforms
      }
      if (overwrite || !data.genres?.length) {
        data.genres = igdb.genres.length > 0 ? igdb.genres : data.genres
      }
      if (overwrite || data.rating == null) {
        data.rating = igdb.rating ?? data.rating
      }
      if (overwrite || !data.similarGames?.length) {
        data.similarGames =
          igdb.similarGames.length > 0 ? igdb.similarGames : data.similarGames
      }
    }
  } catch (err) {
    payload.logger.error(`[IGDB] Sync hook failed: ${String(err)}`)
  } finally {
    data.syncFromIGDB = false
  }

  return data
}
