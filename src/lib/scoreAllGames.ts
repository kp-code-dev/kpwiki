import { getPayload } from 'payload'
import config from '@/payload.config'

export type ScoreGamesOptions = {
  dryRun?: boolean
  rebase?: boolean
  aiBatches?: number
  batchSize?: number
}

export type ScoreGamesResult = {
  totalGames: number
  alreadyAiScored: number
  aiScoredThisRun: number
  updatedGames: number
  tokensUsed: number
  top20: Array<{ title: string; score: number; ai: boolean }>
}

const DEFAULT_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b']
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

class AllModelsExhausted extends Error {}

function parseWaitMs(msg: string): number | null {
  const m = msg.match(/try again in (?:(\d+)m)?\s*([\d.]+)s/i)
  if (!m) return null
  return Math.ceil((Number(m[1] || 0) * 60 + Number(m[2])) * 1000)
}

async function callGroq(
  model: string,
  prompt: string,
  expected: number,
  onTokens: (t: number) => void,
): Promise<Map<number, number>> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY missing in environment')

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
  onTokens(data.usage?.total_tokens ?? 0)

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

export async function runGameScoring(
  options: ScoreGamesOptions = {},
): Promise<ScoreGamesResult> {
  const dryRun = Boolean(options.dryRun)
  const rebase = Boolean(options.rebase)
  const aiBatches = options.aiBatches ?? 6
  const batchSize = options.batchSize ?? 25

  const models = (process.env.GROQ_SCORE_MODELS || DEFAULT_MODELS.join(','))
    .split(',')
    .map((m) => m.trim())
    .filter(Boolean)

  const activeModels = [...models]
  let rr = 0
  let tokensUsed = 0

  const scoreBatch = async (games: any[]): Promise<Map<number, number>> => {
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
      if (activeModels.length === 0) throw new AllModelsExhausted('Daily quota exhausted on all models')
      const model = activeModels[rr++ % activeModels.length]

      try {
        return await callGroq(model, prompt, games.length, (t) => {
          tokensUsed += t
        })
      } catch (err) {
        const msg = (err as Error).message || ''

        if (/per day|\bTPD\b|\bRPD\b/i.test(msg)) {
          activeModels.splice(activeModels.indexOf(model), 1)
          continue
        }
        if (/Request too large/i.test(msg)) throw err

        const wait = parseWaitMs(msg)
        if (/\b429\b/.test(msg) && wait !== null) {
          await sleep(wait + 1000)
          continue
        }

        if (attempt === 6) throw err
        await sleep(attempt * 2000)
      }
    }
    throw new Error('Batch failed after retries')
  }

  const payload = await getPayload({ config })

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

  const alreadyAiScored = all.filter((g) => g.curatedByAi).length

  const pool = all
    .filter((g) => !g.curatedByAi && g.hasPoster)
    .sort((a, b) => b.baseScore - a.baseScore || b.votes - a.votes)

  const totalAi = Math.min(pool.length, aiBatches * batchSize)
  let aiScoredThisRun = 0

  for (let i = 0; i < totalAi; i += batchSize) {
    const slice = pool.slice(i, i + batchSize)
    try {
      const scores = await scoreBatch(slice)
      slice.forEach((g, idx) => {
        const s = scores.get(idx + 1)
        if (typeof s === 'number' && Number.isFinite(s) && s > 0) {
          g.aiScore = Math.max(0, Math.min(100, Math.round(s)))
          aiScoredThisRun++
        }
      })
    } catch (err) {
      if (err instanceof AllModelsExhausted) break
      console.warn('[scoreAllGames] Batch skipped:', (err as Error).message.slice(0, 200))
    }
    await sleep(4000)
  }

  for (const g of all) {
    if (g.aiScore !== null) g.finalScore = g.aiScore
    else if (!rebase && g.curatedScore !== null) g.finalScore = g.curatedScore
    else g.finalScore = g.baseScore

    if (!g.hasPoster && g.finalScore > 35) {
      g.finalScore = 35
    }
  }

  all.sort((a, b) => b.finalScore - a.finalScore)

  let updatedGames = 0
  if (!dryRun) {
    const changed = all.filter(
      (g) => g.curatedScore !== g.finalScore || (g.aiScore !== null && !g.curatedByAi),
    )
    updatedGames = changed.length

    const GameModel = (payload.db as any).collections?.['games']
    const setFor = (g: any) => ({
      curatedScore: g.finalScore,
      ...(g.aiScore !== null ? { curatedByAi: true } : {}),
    })

    if (GameModel?.bulkWrite && changed.length > 0) {
      const ops = changed.map((g) => ({
        updateOne: { filter: { _id: g.id }, update: { $set: setFor(g) } },
      }))
      for (let i = 0; i < ops.length; i += 2000) {
        await GameModel.bulkWrite(ops.slice(i, i + 2000), { ordered: false })
      }
    } else {
      for (const g of changed) {
        await payload.update({
          collection: 'games',
          id: g.id,
          context: { disableRevalidate: true },
          data: setFor(g) as any,
        })
      }
    }
  }

  return {
    totalGames: all.length,
    alreadyAiScored,
    aiScoredThisRun,
    updatedGames,
    tokensUsed,
    top20: all.slice(0, 20).map((g) => ({
      title: g.title,
      score: g.finalScore,
      ai: g.aiScore !== null || g.curatedByAi,
    })),
  }
}