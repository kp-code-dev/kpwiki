import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

/**
 * Usage:
 *   npx tsx scripts/score-all-games.ts --dry-run
 *   npx tsx scripts/score-all-games.ts --ai-batches=20
 *   npx tsx scripts/score-all-games.ts --rebase      (non-AI games ka score bhi baseScore se dobara nikalo)
 *
 * .env:
 *   GROQ_API_KEY=...
 *   GROQ_SCORE_MODELS=openai/gpt-oss-20b,openai/gpt-oss-120b
 */

const DRY_RUN = process.argv.includes('--dry-run')
const REBASE = process.argv.includes('--rebase')
const AI_BATCHES = Number(process.argv.find((a) => a.startsWith('--ai-batches='))?.split('=')[1] || 20)
const BATCH_SIZE = Number(process.argv.find((a) => a.startsWith('--batch-size='))?.split('=')[1] || 25)

const MODELS = (process.env.GROQ_SCORE_MODELS || 'openai/gpt-oss-20b,openai/gpt-oss-120b')
  .split(',')
  .map((m) => m.trim())
  .filter(Boolean)

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function hasPosterOrCover(g: any): boolean {
  const hasCoverUrl = typeof g.coverUrl === 'string' && g.coverUrl.trim().length > 0
  const hasBannerUrl = typeof g.bannerUrl === 'string' && g.bannerUrl.trim().length > 0
  const hasCoverUpload = Boolean(g.coverImage)
  const hasBannerUpload = Boolean(g.bannerImage)
  return hasCoverUrl || hasBannerUrl || hasCoverUpload || hasBannerUpload
}

function getVotes(g: any): number {
  return Number(g.ratingCount || g.totalRatingCount || g.hypes || g.follows || 0)
}

function computeBaseScore(g: any): number {
  let score = 20

  const hasCoverUrl = typeof g.coverUrl === 'string' && g.coverUrl.trim().length > 0
  const hasBannerUrl = typeof g.bannerUrl === 'string' && g.bannerUrl.trim().length > 0
  const hasCoverUpload = Boolean(g.coverImage)
  const hasBannerUpload = Boolean(g.bannerImage)

  if (hasCoverUrl || hasCoverUpload) score += 25
  else if (hasBannerUrl || hasBannerUpload) score += 15
  else score -= 35

  const descLen = ((g.shortDescription || '') + (g.storyline || '')).trim().length
  if (descLen >= 120) score += 14
  else if (descLen >= 40) score += 7

  if (Array.isArray(g.screenshots) && g.screenshots.length > 0) score += 8

  const year = g.releaseDate ? new Date(g.releaseDate).getFullYear() : 0
  if (year >= 2023) score += 14
  else if (year >= 2015) score += 10
  else if (year >= 2008) score += 5
  else if (!year) score -= 10

  const title = String(g.title || '').toLowerCase()
  const flagshipKeywords = [
    'grand theft auto',
    'witcher',
    'red dead',
    'elden ring',
    'god of war',
    'minecraft',
    'cyberpunk',
    'resident evil',
    'assassin',
    'call of duty',
    'spider-man',
    'last of us',
    'zelda',
    'tekken',
    'forza',
    'arkham',
    'fallout',
    'skyrim',
  ]
  const looksLikeAddon =
    /\b(dlc|expansion|add-on|demo|mobile|vr|virtual reality|trial|soundtrack|season pass)\b/.test(
      title,
    )
  if (!looksLikeAddon && (flagshipKeywords.some((kw) => title.includes(kw)) || /\bgta\b/.test(title))) {
    score += 6
  }

  const rating = typeof g.rating === 'number' ? g.rating : 0
  const votes = getVotes(g)
  if (votes > 0) {
    score += Math.min(18, Math.round(Math.log10(votes + 1) * 6))
  } else if (rating > 0 && rating < 10 && rating !== 5) {
    score += Math.round(rating)
  }

  return Math.max(0, Math.min(86, score))
}

// ---------------------------------------------------------------- Groq

const activeModels = [...MODELS]
let rr = 0
let totalTokens = 0

class AllModelsExhausted extends Error {}

function parseWaitMs(msg: string): number | null {
  const m = msg.match(/try again in (?:(\d+)m)?\s*([\d.]+)s/i)
  if (!m) return null
  return Math.ceil((Number(m[1] || 0) * 60 + Number(m[2])) * 1000)
}

async function callGroq(model: string, prompt: string, expected: number): Promise<Map<number, number>> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY missing in .env')

  const isGptOss = model.startsWith('openai/gpt-oss')

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: 900,
      ...(isGptOss ? { reasoning_effort: 'low' } : {}),
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Reply with strictly valid JSON only: {"scores":[...]} where "scores" is an array of exactly ${expected} integers (0-100), one per game, in the same order as the numbered list.`,
        },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!res.ok) throw new Error(`Groq error (${res.status}) [${model}]: ${await res.text()}`)

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
    usage?: { total_tokens?: number }
  }
  totalTokens += data.usage?.total_tokens ?? 0

  const text = data.choices?.[0]?.message?.content?.trim() || '{}'
  const parsed = JSON.parse(text) as { scores?: Record<string, number> | number[] }

  const out = new Map<number, number>()
  const raw = parsed.scores
  if (Array.isArray(raw)) {
    raw.forEach((v, i) => out.set(i + 1, Number(v)))
  } else if (raw && typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) out.set(Number(k), Number(v))
  }
  if (out.size < Math.ceil(expected * 0.9)) {
    throw new Error(`Incomplete scores from ${model}: got ${out.size}/${expected}`)
  }
  return out
}

async function scoreBatch(games: any[]): Promise<Map<number, number>> {
  const lines = games
    .map(
      (g, i) =>
        `${i + 1}. ${g.title} (${g.releaseDate ? String(g.releaseDate).slice(0, 4) : '?'}) | base ${g.baseScore} | rating ${
          g.rating ?? 'N/A'
        }`,
    )
    .join('\n')

  const prompt = `
Curate KPWiki's game catalog. Give each numbered game a curatedScore (0-100) for how popular and recognisable THAT SPECIFIC release is to mainstream players. Judge the exact title, not the franchise it belongs to.
- 88-100: only major standalone flagship games or their definitive editions (e.g. Red Dead Redemption 2, Elden Ring, The Witcher 3, Minecraft, GTA V, Skyrim).
- 72-87: well-known, solid standalone games and notable remasters/editions.
- 45-71: lesser-known standalone games, and sequels or spin-offs with limited reach.
- 15-44: DLC, expansions, add-ons, demos, mobile/browser/VR spin-offs, minigames, collections of minor titles, shovelware, educational or obscure titles.
Franchise names in the title do NOT raise the score by themselves. Base score is only a weak hint.

Games:
${lines}
`.trim()

  for (let attempt = 1; attempt <= 6; attempt++) {
    if (activeModels.length === 0) throw new AllModelsExhausted('Daily quota khatam on all models')
    const model = activeModels[rr++ % activeModels.length]

    try {
      return await callGroq(model, prompt, games.length)
    } catch (err) {
      const msg = (err as Error).message || ''

      if (/per day|\bTPD\b|\bRPD\b/i.test(msg)) {
        console.warn(`  ${model}: daily quota khatam, rotation se hata diya.`)
        activeModels.splice(activeModels.indexOf(model), 1)
        continue
      }
      if (/Request too large/i.test(msg)) throw err

      const wait = parseWaitMs(msg)
      if (/\b429\b/.test(msg) && wait !== null) {
        console.warn(`  ${model}: rate limit, ${Math.ceil(wait / 1000)}s wait.`)
        await sleep(wait + 1000)
        continue
      }

      if (attempt === 6) throw err
      await sleep(attempt * 2000)
    }
  }
  throw new Error('Batch failed after retries')
}

// ---------------------------------------------------------------- main

async function run() {
  const payload = await getPayload({ config })
  console.log(
    `Scoring games | Mode: ${DRY_RUN ? 'DRY RUN' : 'APPLY'} | Models: ${MODELS.join(', ')} | Batch: ${BATCH_SIZE}`,
  )

  let page = 1
  const all: any[] = []

  while (true) {
    const res = await payload.find({ collection: 'games', limit: 1000, page, depth: 0 })

    for (const doc of res.docs as any[]) {
      all.push({
        id: doc.id,
        title: doc.title,
        rating: doc.rating,
        releaseDate: doc.releaseDate,
        votes: getVotes(doc),
        curatedScore: typeof doc.curatedScore === 'number' ? doc.curatedScore : null,
        curatedByAi: Boolean(doc.curatedByAi),
        hasPoster: hasPosterOrCover(doc),
        baseScore: computeBaseScore(doc),
        aiScore: null as number | null,
      })
    }

    if (!res.hasNextPage) break
    page++
  }

  console.log(`Fetched ${all.length} games (${all.filter((g) => g.curatedByAi).length} already AI-scored).`)

  // AI ke liye candidates: jinhe AI ne abhi tak nahi dekha aur jinke paas poster/cover hai
  const pool = all
    .filter((g) => !g.curatedByAi && g.hasPoster)
    .sort((a, b) => b.baseScore - a.baseScore || b.votes - a.votes)

  const totalAi = Math.min(pool.length, AI_BATCHES * BATCH_SIZE)
  const totalBatches = Math.ceil(totalAi / BATCH_SIZE)

  for (let i = 0; i < totalAi; i += BATCH_SIZE) {
    const slice = pool.slice(i, i + BATCH_SIZE)
    const batchNum = i / BATCH_SIZE + 1
    try {
      const scores = await scoreBatch(slice)
      let got = 0
      slice.forEach((g, idx) => {
        const s = scores.get(idx + 1)
        if (typeof s === 'number' && Number.isFinite(s) && s > 0) {
          g.aiScore = Math.max(0, Math.min(100, Math.round(s)))
          got++
        }
      })
      console.log(`Groq scored batch ${batchNum}/${totalBatches} (${got}/${slice.length}) | tokens so far: ${totalTokens}`)
    } catch (err) {
      if (err instanceof AllModelsExhausted) {
        console.warn('\nSaare models ka daily quota khatam. Baaki games kal chalane pe resume honge.')
        break
      }
      console.warn(`Batch ${batchNum} failed, skipping:`, (err as Error).message.slice(0, 200))
    }
    await sleep(4000)
  }

  // Final score: AI score > purana score (downgrade nahi) > baseScore
  for (const g of all) {
    if (g.aiScore !== null) g.finalScore = g.aiScore
    else if (!REBASE && g.curatedScore !== null) g.finalScore = g.curatedScore
    else g.finalScore = g.baseScore

    // Poster / cover na ho to top catalog ranking se neeche rakho
    if (!g.hasPoster && g.finalScore > 35) {
      g.finalScore = 35
    }
  }

  all.sort((a, b) => b.finalScore - a.finalScore)

  const buckets = { '90+': 0, '80-89': 0, '60-79': 0, '40-59': 0, '<40': 0 }
  for (const g of all) {
    if (g.finalScore >= 90) buckets['90+']++
    else if (g.finalScore >= 80) buckets['80-89']++
    else if (g.finalScore >= 60) buckets['60-79']++
    else if (g.finalScore >= 40) buckets['40-59']++
    else buckets['<40']++
  }
  console.log('\nScore distribution:', buckets)

  console.log('\nTop 20 Games after scoring:')
  all.slice(0, 20).forEach((g, idx) => {
    console.log(`${idx + 1}. ${g.title} -> ${g.finalScore}${g.aiScore !== null ? ' (AI)' : ''}`)
  })

  if (!DRY_RUN) {
    const changed = all.filter(
      (g) => g.curatedScore !== g.finalScore || (g.aiScore !== null && !g.curatedByAi),
    )
    const updatedGames = changed.length

    const setFor = (g: any) => ({
      curatedScore: g.finalScore,
      ...(g.aiScore !== null ? { curatedByAi: true } : {}),
    })

    const concurrency = 10
    for (let i = 0; i < changed.length; i += concurrency) {
      const chunk = changed.slice(i, i + concurrency)
      await Promise.all(
        chunk.map((g) =>
          payload.update({
            collection: 'games',
            id: g.id,
            context: { disableRevalidate: true },
            data: setFor(g) as any,
          }),
        ),
      )
    }
  } else {
    console.log('\nDry run complete. Run without --dry-run to apply.')
  }

  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})