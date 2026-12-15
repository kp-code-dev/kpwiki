import { NextResponse } from 'next/server'
import { runGameScoring } from '@/lib/scoreAllGames'

export const maxDuration = 300

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const secret = process.env.CRON_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    // Serverless timeout se bachne ke liye kam batches per cron run rakho
    const result = await runGameScoring({ dryRun: false, aiBatches: 6 })
    return NextResponse.json({ ok: true, result })
  } catch (err) {
    console.error('[cron/score-games] failed:', err)
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}