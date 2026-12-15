import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'

async function main() {
  const confirmed = process.argv.includes('--yes')
  if (!confirmed) {
    console.error('⚠️  Ye script "games" collection ka SAARA data delete kar degi.')
    console.error('Confirm karne ke liye chalayein: npx tsx scripts/reset-games.ts --yes')
    process.exit(1)
  }

  const payload = await getPayload({ config })

  const result = await payload.delete({
    collection: 'games',
    where: {
      id: { exists: true },
    },
  })

  console.log(`🗑️ Deleted ${result.docs.length} games from MongoDB.`)
  process.exit(0)
}

main().catch((err) => {
  console.error('Reset failed:', err)
  process.exit(1)
})