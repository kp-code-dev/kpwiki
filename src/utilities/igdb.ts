export const IGDB_PLATFORM_MAP: Record<
  number,
  'pc' | 'ps5' | 'ps4' | 'xbox-series' | 'xbox-one' | 'switch' | 'android' | 'ios'
> = {
  6: 'pc',
  167: 'ps5',
  48: 'ps4',
  169: 'xbox-series',
  49: 'xbox-one',
  130: 'switch',
  34: 'android',
  39: 'ios',
}

export const PLATFORM_LABELS: Record<string, string> = {
  pc: 'PC (Windows)',
  ps5: 'PlayStation 5',
  ps4: 'PlayStation 4',
  'xbox-series': 'Xbox Series X|S',
  'xbox-one': 'Xbox One',
  switch: 'Nintendo Switch',
  android: 'Android',
  ios: 'iOS',
}

export type IGDBRawSimilarGame = {
  id: number
  name: string
  slug?: string
  total_rating?: number
  first_release_date?: number
  cover?: {
    image_id: string
  }
  artworks?: {
    image_id: string
  }[]
  screenshots?: {
    image_id: string
  }[]
  genres?: {
    name: string
  }[]
}

export type IGDBRawGame = {
  id: number
  name: string
  slug?: string
  summary?: string
  storyline?: string
  first_release_date?: number
  total_rating?: number
  cover?: {
    image_id: string
  }
  artworks?: {
    image_id: string
  }[]
  screenshots?: {
    image_id: string
  }[]
  genres?: {
    name: string
  }[]
  platforms?: number[]
  involved_companies?: {
    developer?: boolean
    publisher?: boolean
    company?: {
      name: string
    }
  }[]
  franchise?: {
    name: string
  }
  franchises?: {
    name: string
  }[]
  collections?: {
    name: string
  }[]
  similar_games?: IGDBRawSimilarGame[]
}

export type MappedSimilarGame = {
  igdbId?: number
  title: string
  slug: string
  coverUrl?: string
  bannerUrl?: string
  rating?: number
  releaseYear?: number
  genres?: string
}

export type MappedIGDBGame = {
  igdbId: number
  title: string
  slug: string
  shortDescription?: string
  description?: string
  storyline?: string
  releaseDate?: string
  developer?: string
  publisher?: string
  franchise?: string
  series?: string
  genres: string[]
  platforms: ('pc' | 'ps5' | 'ps4' | 'xbox-series' | 'xbox-one' | 'switch' | 'android' | 'ios')[]
  rating?: number
  coverUrl?: string
  bannerUrl?: string
  screenshots: { url: string }[]
  similarGames: MappedSimilarGame[]
}

let cachedToken: { token: string; expiresAt: number } | null = null

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export async function getTwitchToken(): Promise<string> {
  const clientId = process.env.TWITCH_CLIENT_ID
  const clientSecret = process.env.TWITCH_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error('Missing TWITCH_CLIENT_ID or TWITCH_CLIENT_SECRET in environment variables')
  }

  // Return in-memory cached token if still valid (with 5-minute buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 5 * 60 * 1000) {
    return cachedToken.token
  }

  const url = new URL('https://id.twitch.tv/oauth2/token')
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('client_secret', clientSecret)
  url.searchParams.set('grant_type', 'client_credentials')

  const res = await fetch(url.toString(), {
    method: 'POST',
    cache: 'no-store',
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Failed to obtain Twitch OAuth token (${res.status}): ${errText}`)
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!data.access_token) {
    throw new Error('Twitch OAuth token response did not include access_token')
  }

  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  }

  return data.access_token
}

export const IGDB_GAME_FIELDS = `
  fields name, slug, summary, storyline, first_release_date, total_rating,
    cover.image_id, artworks.image_id, screenshots.image_id, genres.name, platforms,
    involved_companies.company.name, involved_companies.developer,
    involved_companies.publisher,
    franchise.name, franchises.name, collections.name,
    similar_games.name, similar_games.slug, similar_games.total_rating,
    similar_games.first_release_date, similar_games.cover.image_id,
    similar_games.artworks.image_id, similar_games.screenshots.image_id,
    similar_games.genres.name;
`

export async function queryIGDBGames(apicalypseBody: string): Promise<IGDBRawGame[]> {
  const clientId = process.env.TWITCH_CLIENT_ID
  if (!clientId) {
    throw new Error('Missing TWITCH_CLIENT_ID in environment variables')
  }

  const token = await getTwitchToken()

  const res = await fetch('https://api.igdb.com/v4/games', {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      Authorization: `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body: apicalypseBody,
    next: { revalidate: 3600 },
  })

  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`IGDB API error (${res.status}): ${errText}`)
  }

  const games = await res.json()
  if (!Array.isArray(games)) {
    throw new Error(`Unexpected IGDB response: ${JSON.stringify(games)}`)
  }

  return games as IGDBRawGame[]
}

export function mapIGDBGame(g: IGDBRawGame): MappedIGDBGame {
  const companies = g.involved_companies || []
  const developers = companies
    .filter((c) => c.developer && c.company?.name)
    .map((c) => c.company!.name)
  const publishers = companies
    .filter((c) => c.publisher && c.company?.name)
    .map((c) => c.company!.name)

  const developer = developers.length > 0 ? Array.from(new Set(developers)).join(', ') : undefined
  const publisher = publishers.length > 0 ? Array.from(new Set(publishers)).join(', ') : undefined

  const platforms = Array.from(
    new Set(
      (g.platforms || [])
        .map((p) => IGDB_PLATFORM_MAP[p])
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    ),
  )

  const franchiseNames = [
    g.franchise?.name,
    ...(g.franchises || []).map((f) => f.name),
  ].filter((n): n is string => Boolean(n))
  const franchise = franchiseNames.length > 0 ? Array.from(new Set(franchiseNames)).join(', ') : undefined

  const seriesNames = (g.collections || []).map((c) => c.name).filter((n): n is string => Boolean(n))
  const series = seriesNames.length > 0 ? Array.from(new Set(seriesNames)).join(', ') : undefined

  // Wide 16:9 HD Banner Cover (prefer IGDB 1080p artwork, then 1080p screenshot, then cover)
  const bannerImageId =
    g.artworks?.[0]?.image_id || g.screenshots?.[0]?.image_id || g.cover?.image_id
  const bannerUrl = bannerImageId
    ? `https://images.igdb.com/igdb/image/upload/t_1080p/${bannerImageId}.jpg`
    : undefined

  const coverUrl = g.cover?.image_id
    ? `https://images.igdb.com/igdb/image/upload/t_cover_big_2x/${g.cover.image_id}.jpg`
    : undefined

  const similarGames: MappedSimilarGame[] = (g.similar_games || [])
    .filter((sg) => Boolean(sg?.name))
    .slice(0, 8)
    .map((sg) => {
      const sgWideId =
        sg.artworks?.[0]?.image_id || sg.screenshots?.[0]?.image_id || sg.cover?.image_id
      return {
        igdbId: sg.id,
        title: sg.name,
        slug: sg.slug || slugify(sg.name),
        coverUrl: sg.cover?.image_id
          ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${sg.cover.image_id}.jpg`
          : undefined,
        bannerUrl: sgWideId
          ? `https://images.igdb.com/igdb/image/upload/t_screenshot_big/${sgWideId}.jpg`
          : undefined,
        rating: sg.total_rating ? Math.round(sg.total_rating) / 10 : undefined,
        releaseYear: sg.first_release_date
          ? new Date(sg.first_release_date * 1000).getFullYear()
          : undefined,
        genres: (sg.genres || [])
          .map((x) => x.name)
          .filter(Boolean)
          .slice(0, 2)
          .join(', '),
      }
    })

  return {
    igdbId: g.id,
    title: g.name,
    slug: g.slug || slugify(g.name),
    shortDescription: g.summary,
    description: g.storyline || g.summary,
    storyline: g.storyline,
    releaseDate: g.first_release_date
      ? new Date(g.first_release_date * 1000).toISOString()
      : undefined,
    developer,
    publisher,
    franchise,
    series,
    genres: (g.genres || []).map((x) => x.name).filter(Boolean),
    platforms,
    rating: g.total_rating ? Math.round(g.total_rating) / 10 : undefined,
    coverUrl,
    bannerUrl,
    screenshots: (g.screenshots || []).map((s) => ({
      url: `https://images.igdb.com/igdb/image/upload/t_screenshot_huge/${s.image_id}.jpg`,
    })),
    similarGames,
  }
}

export async function fetchIGDBGameDetails(opts: {
  igdbId?: number | null
  slug?: string | null
  title?: string | null
}): Promise<MappedIGDBGame | null> {
  if (!process.env.TWITCH_CLIENT_ID || !process.env.TWITCH_CLIENT_SECRET) {
    return null
  }

  try {
    if (opts.igdbId) {
      const games = await queryIGDBGames(`
        ${IGDB_GAME_FIELDS}
        where id = ${Number(opts.igdbId)};
        limit 1;
      `)
      if (games[0]) return mapIGDBGame(games[0])
    }

    if (opts.slug) {
      const safeSlug = opts.slug.replace(/[^a-z0-9-_]/gi, '')
      if (safeSlug) {
        const games = await queryIGDBGames(`
          ${IGDB_GAME_FIELDS}
          where slug = "${safeSlug}";
          limit 1;
        `)
        if (games[0]) return mapIGDBGame(games[0])
      }
    }

    if (opts.title) {
      const safeTitle = opts.title.replace(/"/g, '\\"')
      const games = await queryIGDBGames(`
        ${IGDB_GAME_FIELDS}
        where name ~ "${safeTitle}" & version_parent = null;
        sort total_rating_count desc;
        limit 1;
      `)
      if (games[0]) return mapIGDBGame(games[0])

      const fallbackGames = await queryIGDBGames(`
        ${IGDB_GAME_FIELDS}
        search "${safeTitle}";
        where version_parent = null;
        limit 5;
      `)
      if (fallbackGames[0]) return mapIGDBGame(fallbackGames[0])
    }

    return null
  } catch (err) {
    console.error('[IGDB] Failed to fetch game details:', err)
    return null
  }
}
