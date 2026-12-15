import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const APPLY = process.argv.includes('--apply')
const PUBLISH = process.argv.includes('--publish')
const GROQ_MODEL = process.env.GROQ_GOTW_MODEL || 'groq/compound-mini'
const COOLDOWN_WEEKS = 8

type PickResult = {
  gameId: string
  blurb: string
  reason: string
  sources?: Array<{ title: string; url: string }>
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function extractJson(raw: string): PickResult {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  const start = cleaned.indexOf('{')
  const end = cleaned.lastIndexOf('}')
  if (start === -1 || end === -1 || end <= start) {
    throw new Error(`No JSON object found in response: ${cleaned.slice(0, 200)}`)
  }
  return JSON.parse(cleaned.slice(start, end + 1)) as PickResult
}

async function callGroqCompound(prompt: string): Promise<PickResult> {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) throw new Error('GROQ_API_KEY missing in .env')

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0.25,
      messages: [
        {
          role: 'system',
          content:
            'You are the editor of KPWiki. Use live web search to check recent gaming news, updates, or buzz for the candidate games, then reply ONLY with a valid JSON object: {"gameId":"...","blurb":"...","reason":"...","sources":[{"title":"...","url":"..."}]}. Do not include markdown or extra text.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!res.ok) {
    throw new Error(`Groq error (${res.status}): ${await res.text()}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const text = data.choices?.[0]?.message?.content?.trim()
  if (!text) throw new Error('Empty response from Groq Compound')
  return extractJson(text)
}

async function run() {
  const payload = await getPayload({ config })
  const now = Date.now()

  // Read current GOTW history so we don't repeat recent picks
  let currentGotw: any = null
  try {
    currentGotw = await payload.findGlobal({ slug: 'game-of-the-week' as any })
  } catch {
    currentGotw = null
  }

  const recentIds = new Set<string>()
  const currentGameId =
    typeof currentGotw?.game === 'object' ? currentGotw?.game?.id : currentGotw?.game
  if (currentGameId) recentIds.add(String(currentGameId))

  if (Array.isArray(currentGotw?.history)) {
    const cutoff = now - COOLDOWN_WEEKS * 7 * 24 * 60 * 60 * 1000
    for (const entry of currentGotw.history) {
      const pickedAt = entry?.pickedAt ? new Date(entry.pickedAt).getTime() : 0
      const gid = typeof entry?.game === 'object' ? entry?.game?.id : entry?.game
      if (gid && pickedAt >= cutoff) recentIds.add(String(gid))
    }
  }

  // Fetch top curated candidates with cover art
  const res = await payload.find({
    collection: 'games',
    limit: 25,
    sort: '-curatedScore',
    where: {
      and: [
        { coverUrl: { exists: true } },
        { coverUrl: { not_equals: '' } },
      ],
    },
    depth: 0,
  })

  const candidates = (res.docs as any[])
    .filter((g) => !recentIds.has(String(g.id)))
    .slice(0, 12)

  if (candidates.length === 0) {
    throw new Error('No eligible candidate games found')
  }

  const today = new Date(now).toISOString().slice(0, 10)
  console.log(`Candidates: ${candidates.length} | Mode: ${APPLY ? 'APPLY' : 'DRY RUN'} | Model: ${GROQ_MODEL}`)
  candidates.forEach((g) => {
    console.log(`- [${g.id}] ${g.title} (${g.releaseDate ? String(g.releaseDate).slice(0, 10) : '?'})`)
  })

  const candidateList = candidates
    .map((g) => {
      const rel = g.releaseDate ? String(g.releaseDate).slice(0, 10) : 'Unknown'
      const platforms = Array.isArray(g.platforms) ? g.platforms.join(', ') : 'N/A'
      const genres = Array.isArray(g.genres) ? g.genres.join(', ') : 'N/A'
      return `- ID: ${g.id} | Title: ${g.title} | Release: ${rel} | Rating: ${g.rating ?? 'N/A'} | Score: ${g.curatedScore ?? 0} | Genres: ${genres} | Platforms: ${platforms}`
    })
    .join('\n')

  const prompt = `
Today's date is ${today}.
Pick ONE "Game of the Week" for KPWiki strictly from the candidate list below.

Selection criteria:
1. Check recent gaming news, updates, trailers, community buzz, or release relevance around ${today}.
2. Balance mainstream player appeal, rating/quality signals, and freshness.

Rules:
- "gameId" MUST match one candidate ID from the list verbatim.
- "blurb": 2-3 crisp, engaging sentences (max ~60 words) summarizing why players should check it out right now. Do not fabricate exact facts if uncertain.
- "reason": 1 clear sentence explaining why it won this week.
- "sources": array of {"title": "...", "url": "..."} from web search if available, otherwise [].

Return ONLY valid JSON:
{"gameId": "...", "blurb": "...", "reason": "...", "sources": []}

Candidates:
${candidateList}
`.trim()

  let pick: PickResult | null = null

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const rawPick = await callGroqCompound(prompt)
      const match = candidates.find((g) => String(g.id) === String(rawPick.gameId))
      if (!match) throw new Error(`Invalid gameId from Groq: ${rawPick.gameId}`)
      if (!rawPick.blurb || rawPick.blurb.trim().length < 25) throw new Error('Blurb too short')
      pick = {
        gameId: String(match.id),
        blurb: rawPick.blurb.trim(),
        reason: (rawPick.reason || '').trim(),
        sources: Array.isArray(rawPick.sources) ? rawPick.sources.slice(0, 4) : [],
      }
      break
    } catch (err) {
      console.warn(`Groq attempt ${attempt}/3 failed:`, (err as Error).message)
      if (attempt === 3) throw err
      await sleep(attempt * 1500)
    }
  }

  if (!pick) throw new Error('Failed to pick Game of the Week')

  const chosen = candidates.find((g) => String(g.id) === pick!.gameId)!
  console.log('\n' + '='.repeat(50))
  console.log(`Provider         : Groq (${GROQ_MODEL})`)
  console.log(`Game of the Week : ${chosen.title} (ID: ${chosen.id})`)
  console.log(`Reason           : ${pick.reason}`)
  console.log(`Blurb            : ${pick.blurb}`)
  if (pick.sources && pick.sources.length > 0) {
    console.log('Sources          :')
    pick.sources.forEach((s) => console.log(`  - ${s.title}: ${s.url}`))
  }

  if (APPLY) {
    const prevHistory = Array.isArray(currentGotw?.history) ? currentGotw.history : []
    const nextHistory = [
      {
        game: chosen.id,
        pickedAt: new Date(now).toISOString(),
        blurb: pick.blurb,
        reason: pick.reason,
      },
      ...prevHistory,
    ].slice(0, 20)

    await payload.updateGlobal({
      slug: 'game-of-the-week' as any,
      context: { disableRevalidate: true },
      data: {
        game: chosen.id,
        blurb: pick.blurb,
        reason: pick.reason,
        sources: pick.sources ?? [],
        pickedAt: new Date(now).toISOString(),
        ...(PUBLISH ? { _status: 'published' } : {}),
        history: nextHistory,
      } as any,
    })
    console.log('\nSaved to game-of-the-week global!')
  } else {
    console.log('\nDry run finished. Save karne ke liye: npx tsx scripts/ai-curate-games.ts --apply --publish')
  }

  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})