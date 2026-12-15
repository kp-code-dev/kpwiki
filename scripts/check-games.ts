import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'

async function main() {
  const payload = await getPayload({ config })

  const res = await payload.find({
    collection: 'games',
    limit: 15,
    sort: '-updatedAt',
  })

  const missingCoverCount = await payload.count({
    collection: 'games',
    where: {
      or: [{ coverUrl: { exists: false } }, { coverUrl: { equals: '' } }],
    },
  })

  console.log(`Total games in DB: ${res.totalDocs}`)
  console.log(`Games missing coverUrl: ${missingCoverCount.totalDocs}`)
  console.log('\nLatest 15 updated games:')
  console.log(
    JSON.stringify(
      res.docs.map((d) => ({
        id: d.id,
        title: d.title,
        slug: d.slug,
        igdbId: d.igdbId ?? null,
        hasCoverUrl: Boolean(d.coverUrl),
        screenshotsCount: Array.isArray(d.screenshots) ? d.screenshots.length : 0,
        rating: d.rating ?? null,
      })),
      null,
      2,
    ),
  )

  process.exit(0)
}

main().catch((err) => {
  console.error('Error checking games:', err)
  process.exit(1)
})