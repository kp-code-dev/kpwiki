import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { headers } from 'next/headers'
import { IGDB_GAME_FIELDS, mapIGDBGame, queryIGDBGames } from '@/utilities/igdb'

export async function GET(request: Request) {
  try {
    const payload = await getPayload({ config: configPromise })
    const { user } = await payload.auth({ headers: await headers() })

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')?.trim()
    const igdbId = searchParams.get('id')?.trim()

    if (!query && !igdbId) {
      return NextResponse.json({ games: [] })
    }

    let body: string
    if (igdbId && /^\d+$/.test(igdbId)) {
      body = `
        ${IGDB_GAME_FIELDS}
        where id = ${Number(igdbId)};
        limit 1;
      `
    } else {
      const safeQuery = (query || '').replace(/"/g, '\\"')
      body = `
        ${IGDB_GAME_FIELDS}
        search "${safeQuery}";
        where version_parent = null;
        limit 8;
      `
    }

    const rawGames = await queryIGDBGames(body)
    const games = rawGames.map(mapIGDBGame)

    return NextResponse.json({ games })
  } catch (err) {
    console.error('[IGDB Admin Search API] Error:', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch from IGDB' },
      { status: 500 },
    )
  }
}
