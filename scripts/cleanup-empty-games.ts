import 'dotenv/config'
import { MongoClient } from 'mongodb'

const DRY_RUN = !process.argv.includes('--delete')
const uri = process.env.DATABASE_URL || process.env.MONGODB_URI

if (!uri) {
  throw new Error('DATABASE_URL (or MONGODB_URI) is missing in environment variables')
}

const emptyField = (field: string) => ({
  $or: [{ [field]: { $exists: false } }, { [field]: null }, { [field]: '' }],
})

const emptyArray = (field: string) => ({
  $or: [{ [field]: { $exists: false } }, { [field]: null }, { [field]: { $size: 0 } }],
})

// Targets only games with NO image AND NO text content
const junkFilter: Record<string, unknown> = {
  $and: [
    {
      $and: [
        emptyField('coverUrl'),
        emptyField('bannerUrl'),
        emptyArray('screenshots'),
      ],
    },
    {
      $and: [
        emptyField('shortDescription'),
        emptyField('storyline'),
        emptyField('description'),
      ],
    },
  ],
}

async function run() {
  const client = new MongoClient(uri!)

  try {
    await client.connect()
    const db = client.db() // Uses DB name from URI; pass db.db('kp-wiki') if needed
    const gamesCollection = db.collection('games')

    const totalGames = await gamesCollection.countDocuments({})
    const matchedCount = await gamesCollection.countDocuments(junkFilter)

    const samples = await gamesCollection
      .find(junkFilter, {
        projection: { _id: 1, title: 1, slug: 1, igdbId: 1, series: 1, franchise: 1 },
      })
      .limit(10)
      .toArray()

    console.log('====================================')
    console.log(`Total games in collection : ${totalGames}`)
    console.log(`Matching empty/junk games : ${matchedCount}`)
    console.log(`Mode                      : ${DRY_RUN ? 'DRY RUN (no deletion)' : 'DELETE'}`)
    console.log('Sample matches (up to 10) :')
    console.table(samples)

    if (DRY_RUN) {
      console.log('\nDry run complete. To actually delete these documents, run with --delete:')
      console.log('npx tsx scripts/cleanup-empty-games.ts --delete')
      return
    }

    const deleteResult = await gamesCollection.deleteMany(junkFilter)
    const remainingGames = await gamesCollection.countDocuments({})

    console.log(`Deleted documents         : ${deleteResult.deletedCount}`)
    console.log(`Remaining games           : ${remainingGames}`)
    console.log('====================================')
  } finally {
    await client.close()
  }
}

run().catch((err) => {
  console.error('Cleanup failed:', err)
  process.exit(1)
})