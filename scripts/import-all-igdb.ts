// import 'dotenv/config'
// import { getPayload } from 'payload'
// import config from '@payload-config'
// import { IGDB_GAME_FIELDS, mapIGDBGame, queryIGDBGames } from '../src/utilities/igdb'

// const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// async function main() {
//   // Batch size (max 500 allowed by IGDB per query)
//   const batchSize = Math.min(Number(process.argv[2] || 300), 500)
//   const payload = await getPayload({ config })

//   let offset = 0
//   let totalFetched = 0
//   let totalCreated = 0
//   let totalUpdated = 0

//   console.log(`Starting full IGDB sync (batchSize=${batchSize}, no fixed count cap)...`)

//   while (true) {
//     const body = `
//       ${IGDB_GAME_FIELDS}
//       where name != null;
//       sort id asc;
//       limit ${batchSize};
//       offset ${offset};
//     `

//     const games = await queryIGDBGames(body)
//     if (!games.length) {
//       console.log('IGDB returned no more games. Sync complete!')
//       break
//     }

//     for (const raw of games) {
//       const data = mapIGDBGame(raw)

//       const existing = await payload.find({
//         collection: 'games',
//         where: {
//           or: [{ igdbId: { equals: data.igdbId } }, { slug: { equals: data.slug } }],
//         },
//         limit: 1,
//       })

//       if (existing.docs[0]) {
//         await payload.update({
//           collection: 'games',
//           id: existing.docs[0].id,
//           data,
//           context: { disableRevalidate: true, skipIGDBSync: true },
//         })
//         totalUpdated++
//       } else {
//         await payload.create({
//           collection: 'games',
//           data,
//           context: { disableRevalidate: true, skipIGDBSync: true },
//         })
//         totalCreated++
//       }
//     }

//     totalFetched += games.length
//     offset += games.length

//     console.log(
//       `Offset ${offset} | Fetched: ${totalFetched} | Created: ${totalCreated} | Updated: ${totalUpdated}`,
//     )

//     // IGDB rate limit safe rakhne ke liye pause
//     await sleep(350)
//   }

//   console.log(
//     `Finished! Total fetched: ${totalFetched}, Created: ${totalCreated}, Updated: ${totalUpdated}`,
//   )
//   process.exit(0)
// }

// main().catch((err) => {
//   console.error('Sync stopped due to error:', err)
//   process.exit(1)
// })

import 'dotenv/config'
import mongoose from 'mongoose'
import { getPayload } from 'payload'
import config from '@payload-config'
import { IGDB_GAME_FIELDS, mapIGDBGame, queryIGDBGames } from '../src/utilities/igdb'

const TARGET_STORAGE_MB = 100
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function withRetry<T>(fn: () => Promise<T>, retries = 4): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn()
    } catch (err: any) {
      const isLockTimeout =
        err?.code === 24 ||
        err?.codeName === 'LockTimeout' ||
        err?.errorLabelSet?.has?.('TransientTransactionError')

      if (!isLockTimeout || attempt === retries) throw err

      const waitMs = attempt * 400
      console.warn(`⚠️ LockTimeout hit, retrying in ${waitMs}ms (attempt ${attempt}/${retries})...`)
      await sleep(waitMs)
    }
  }
  throw new Error('Retry failed unexpectedly')
}

async function getTotalUsedMB(): Promise<number> {
  const db = mongoose.connection.db
  if (!db) return 0
  const stats = await db.stats()
  return (stats.storageSize + stats.indexSize) / (1024 * 1024)
}

async function main() {
  // Usage: npx tsx scripts/import-all-igdb.ts [batchSize] [startOffset] [--update]
  const batchSize = Math.min(Number(process.argv[2] || 300), 500)
  let offset = Number(process.argv[3] || 0)
  const shouldUpdateExisting = process.argv.includes('--update')

  const payload = await getPayload({ config })

  let totalFetched = 0
  let totalCreated = 0
  let totalUpdated = 0
  let totalSkipped = 0

  console.log(
    `Starting IGDB sync (batchSize=${batchSize}, startOffset=${offset}, updateExisting=${shouldUpdateExisting}, cap=${TARGET_STORAGE_MB}MB)...`,
  )

    const MAX_ALLOWED_MB = 100
    const currentMB = await getTotalUsedMB()
    if (currentMB >= MAX_ALLOWED_MB) {
        console.log(`Reached ${currentMB.toFixed(2)} MB — stopping import.`)
        return
    }

  while (true) {
    const currentUsedMB = await getTotalUsedMB()
    if (currentUsedMB >= TARGET_STORAGE_MB) {
      console.log(
        `🛑 Reached ${currentUsedMB.toFixed(2)} MB (target cap: ${TARGET_STORAGE_MB} MB). Stopping safely!`,
      )
      break
    }

    const body = `
      ${IGDB_GAME_FIELDS}
      where name != null;
      sort id asc;
      limit ${batchSize};
      offset ${offset};
    `

    const games = await queryIGDBGames(body)
    if (!games.length) {
      console.log('IGDB returned no more games. Sync complete!')
      break
    }

    for (const raw of games) {
      const data = mapIGDBGame(raw)

      const existing = await withRetry(() =>
        payload.find({
          collection: 'games',
          where: {
            or: [{ igdbId: { equals: data.igdbId } }, { slug: { equals: data.slug } }],
          },
          limit: 1,
          depth: 0,
        }),
      )

      if (existing.docs[0]) {
        if (shouldUpdateExisting) {
          await withRetry(() =>
            payload.update({
              collection: 'games',
              id: existing.docs[0].id,
              data,
              context: { disableRevalidate: true, skipIGDBSync: true },
            }),
          )
          totalUpdated++
        } else {
          totalSkipped++
        }
      } else {
        await withRetry(() =>
          payload.create({
            collection: 'games',
            data,
            context: { disableRevalidate: true, skipIGDBSync: true },
          }),
        )
        totalCreated++
      }
    }

    totalFetched += games.length
    offset += games.length

    const usedAfterBatch = await getTotalUsedMB()
    console.log(
      `Offset ${offset} | Created: ${totalCreated} | Skipped: ${totalSkipped} | Updated: ${totalUpdated} | Storage: ${usedAfterBatch.toFixed(2)} MB`,
    )

    // IGDB + Atlas M0 rate limit safe pause
    await sleep(500)
  }

  console.log(
    `Finished! Fetched: ${totalFetched}, Created: ${totalCreated}, Skipped: ${totalSkipped}, Updated: ${totalUpdated}`,
  )
  process.exit(0)
}

main().catch((err) => {
  console.error('Sync stopped due to error:', err)
  process.exit(1)
})