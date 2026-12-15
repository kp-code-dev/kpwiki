import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'

async function syncExisting() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'games', limit: 100 })

  console.log(`Found ${docs.length} games in DB. Syncing missing IGDB details...`)

  for (const game of docs) {
    const updated = await payload.update({
      collection: 'games',
      id: game.id,
      data: {
        syncFromIGDB: true,
      },
      context: {
        disableRevalidate: true,
      },
    })

    console.log(
      `✓ ${updated.title} -> igdbId: ${updated.igdbId ?? 'none'}, banner: ${Boolean(updated.bannerUrl)}, franchise/series: ${updated.franchise || updated.series || 'none'}, similar: ${updated.similarGames?.length ?? 0}`,
    )
  }

  process.exit(0)
}

syncExisting().catch((e) => {
  console.error(e)
  process.exit(1)
})
