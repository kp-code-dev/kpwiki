import { NextResponse } from 'next/server'
import { runGotwCuration } from '@/lib/curateGotw'

export const maxDuration = 300

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization')
  const secret = process.env.CRON_SECRET

  if (!secret || authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await runGotwCuration({ apply: true, publish: true })
    return NextResponse.json({ ok: true, result })
  } catch (err) {
    console.error('[cron/gotw] failed:', err)
    return NextResponse.json({ ok: false, error: (err as Error).message }, { status: 500 })
  }
}