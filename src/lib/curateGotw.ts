import { getPayload } from 'payload'
import config from '@/payload.config'

export type CurateGotwOptions = {
  apply?: boolean
  publish?: boolean
  candidateLimit?: number
}

export type GotwResult = {
  mode: 'DRY_RUN' | 'APPLIED'
  model: string
  pickedGame: {
    id: string | number
    title: string
    slug?: string | null
    releaseDate?: string | null
  }
  reason: string
  blurb: string
}

const DEFAULT_GOTW_MODEL = process.env.GROQ_GOTW_MODEL || 'openai/gpt-oss-120b'

function buildPrompt(candidates: any[]): string {
  const list = candidates
    .map(
      (g, i) =>
        `${i + 1}. [ID: ${g.id}] ${g.title} (${g.releaseDate ? String(g.releaseDate).slice(0, 10) : '?'}) | curatedScore: ${
          g.curatedScore ?? 'N/A'
        } | rating: ${g.rating ?? 'N/A'}`,
    )
    .join('\n')

  return `
Select the best "Game of the Week" for KPWiki from the candidates below.
Return strictly valid JSON in this exact shape:
{
  "selectedId": "<exact ID from list>",
  "reason": "<concise 1-2 sentence reason>",
  "blurb": "<engaging 2-3 sentence highlight blurb for the homepage/sidebar>"
}

Candidates:
${list}
`.trim()
}

async function pickWithGroq(model: string, prompt: string) {
  const apiKey = process.env.GROQ_API_KEY
  if (!apiKey) {
    throw new Error('GROQ_API_KEY missing in environment')
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      max_tokens: 900,
      ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You are a gaming editor for KPWiki. Respond strictly with valid JSON containing selectedId, reason, and blurb.',
        },
        { role: 'user', content: prompt },
      ],
    }),
  })

  if (!res.ok) {
    throw new Error(`Groq error (${res.status}) [${model}]: ${await res.text()}`)
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>
  }
  const rawContent = data.choices?.[0]?.message?.content?.trim() || '{}'
  return JSON.parse(rawContent) as {
    selectedId?: string | number
    reason?: string
    blurb?: string
  }
}

export async function runGotwCuration(
  options: CurateGotwOptions = {},
): Promise<GotwResult> {
  const apply = Boolean(options.apply)
  const publish = Boolean(options.publish)
  const candidateLimit = options.candidateLimit ?? 12
  const model = process.env.GROQ_GOTW_MODEL || DEFAULT_GOTW_MODEL

  const payload = await getPayload({ config })

  const res = await payload.find({
    collection: 'games',
    sort: '-curatedScore',
    limit: candidateLimit,
    depth: 0,
    where: {
      and: [
        { coverUrl: { exists: true } },
        { coverUrl: { not_equals: '' } },
      ],
    },
  })

  const candidates = res.docs as any[]
  if (candidates.length === 0) {
    throw new Error('No candidate games found with coverUrl.')
  }

  const aiPick = await pickWithGroq(model, buildPrompt(candidates))
  const chosen =
    candidates.find((g) => String(g.id) === String(aiPick.selectedId)) || candidates[0]

  const reason =
    aiPick.reason?.trim() ||
    `Selected ${chosen.title} based on high catalog curation score and broad player appeal.`
  const blurb =
    aiPick.blurb?.trim() ||
    `${chosen.title} stands out this week on KPWiki with strong catalog ranking and standout gameplay appeal.`

  if (apply) {
    // 1. Pichhle featured games ka flag reset karo (agar `featured` checkbox use ho raha hai)
    const currentFeatured = await payload.find({
      collection: 'games',
      where: { featured: { equals: true } },
      limit: 50,
      depth: 0,
    })

    for (const doc of currentFeatured.docs as any[]) {
      if (String(doc.id) !== String(chosen.id)) {
        await payload.update({
          collection: 'games',
          id: doc.id,
          context: { disableRevalidate: true },
          data: { featured: false } as any,
        })
      }
    }

    // 2. Naye Game of the Week ko featured mark karo (aur draft/publish status support ho to publish karo)
    await payload.update({
      collection: 'games',
      id: chosen.id,
      ...(publish ? { draft: false } : {}),
      data: { featured: true } as any,
    })

    // Agar aapke project mein koi Payload Global (jaise `game-of-the-week`) hai,
    // to yahan `await payload.updateGlobal({ slug: 'game-of-the-week', data: { ... } })` bhi call kar sakte ho.
  }

  return {
    mode: apply ? 'APPLIED' : 'DRY_RUN',
    model,
    pickedGame: {
      id: chosen.id,
      title: chosen.title,
      slug: chosen.slug ?? null,
      releaseDate: chosen.releaseDate ?? null,
    },
    reason,
    blurb,
  }
}