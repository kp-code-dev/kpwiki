import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'

async function ensureIndexes() {
  const payload = await getPayload({ config })
  const gamesModel = payload.db.collections['games']

  if (!gamesModel) {
    throw new Error('Games Mongoose model not found')
  }

  const col = gamesModel.collection

  await Promise.all([
    col.createIndex({ curatedScore: -1, createdAt: -1 }),
    col.createIndex({ curatedScore: -1, _id: -1 }),
    col.createIndex({ curatedScore: -1, _id: 1 }),
    col.createIndex({ rating: -1, createdAt: -1 }),
    col.createIndex({ rating: -1, _id: 1 }),
    col.createIndex({ releaseDate: -1, _id: 1 }),
    col.createIndex({ releaseDate: 1, _id: 1 }),
    col.createIndex({ title: 1, _id: 1 }),
    col.createIndex({ updatedAt: -1, _id: 1 }),
    col.createIndex({ developer: 1 }),
    col.createIndex({ publisher: 1 }),
    col.createIndex({ franchise: 1 }),
    col.createIndex({ series: 1 }),
    col.createIndex({ platforms: 1 }),
    col.createIndex({ genres: 1 }),
    col.createIndex({ featured: 1, rating: -1 }),
  ])

  console.log('✓ All compound and filter indexes verified on kp-wiki.games')
  process.exit(0)
}

ensureIndexes().catch((e) => {
  console.error(e)
  process.exit(1)
})
