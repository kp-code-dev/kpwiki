import type { Metadata } from 'next'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import configPromise from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'

import type { Game, Media } from '@/payload-types'
import {
  GameBannerHeroImage,
  GameSidebarThumbnail,
} from '@/components/Games/GameDetailHero'
import { fetchIGDBGameDetails, PLATFORM_LABELS, type MappedSimilarGame } from '@/utilities/igdb'
import { SITE_URL, resolveOgImage } from '@/utilities/mergeOpenGraph'

const GameScreenshotsGallery = dynamic(() =>
  import('@/components/Games/GameDetailMedia').then((m) => m.GameScreenshotsGallery),
)

import {
  FiArrowLeft,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiChevronRight,
  FiCompass,
  FiCpu,
  FiFileText,
  FiFolder,
  FiGrid,
  FiLayers,
  FiMonitor,
  FiStar,
  FiTag,
  FiUsers,
} from 'react-icons/fi'
import { FaAndroid, FaApple, FaGamepad, FaPlaystation, FaWindows, FaXbox } from 'react-icons/fa'
import { BsNintendoSwitch } from 'react-icons/bs'

export const revalidate = 3600

type Props = {
  params: Promise<{
    slug: string
  }>
}

function getPlatformIcon(platform: string) {
  switch (platform) {
    case 'pc':
      return <FaWindows size={14} />
    case 'ps5':
    case 'ps4':
      return <FaPlaystation size={15} />
    case 'xbox-series':
    case 'xbox-one':
      return <FaXbox size={14} />
    case 'switch':
      return <BsNintendoSwitch size={14} />
    case 'android':
      return <FaAndroid size={14} />
    case 'ios':
      return <FaApple size={15} />
    default:
      return <FiMonitor size={14} />
  }
}

function resolveMediaUrl(mediaField?: (string | null) | Media): string | null {
  if (mediaField && typeof mediaField === 'object' && (mediaField as Media).url) {
    return (mediaField as Media).url!
  }
  return null
}

const resolveGameData = cache(async (slug: string) => {
  const payload = await getPayload({
    config: configPromise,
  })

  const result = await payload.find({
    collection: 'games',
    where: {
      slug: {
        equals: slug,
      },
    },
    depth: 1,
    limit: 1,
    pagination: false,
    select: {
      title: true,
      slug: true,
      igdbId: true,
      cloudinaryPublicId: true,
      bannerUrl: true,
      bannerImage: true,
      coverUrl: true,
      coverImage: true,
      screenshots: true,
      shortDescription: true,
      storyline: true,
      description: true,
      releaseDate: true,
      rating: true,
      developer: true,
      publisher: true,
      franchise: true,
      series: true,
      genres: true,
      platforms: true,
      featured: true,
      relatedGames: true,
      similarGames: true,
    },
  })

  const dbGame = result.docs[0] ?? null

  const needsIGDBEnrichment =
    !dbGame ||
    ((!dbGame.bannerUrl && !dbGame.coverUrl) &&
      (!dbGame.shortDescription && !dbGame.storyline))

  const igdbGame = needsIGDBEnrichment
    ? await fetchIGDBGameDetails({
        igdbId: dbGame?.igdbId,
        slug: dbGame?.slug ?? slug,
        title: dbGame?.title,
      })
    : null

  if (!dbGame && !igdbGame) {
    return null
  }

  const dbScreenshots = (dbGame?.screenshots || [])
    .map((s) => s.url)
    .filter((u): u is string => Boolean(u))
  const igdbScreenshots = (igdbGame?.screenshots || [])
    .map((s) => s.url)
    .filter((u): u is string => Boolean(u))
  const screenshots = dbScreenshots.length > 0 ? dbScreenshots : igdbScreenshots

  // Wide 16:9 Banner Cover Photo (NOT vertical poster):
  // Priority: Custom Uploaded Banner -> Admin/IGDB Banner URL -> First HD Screenshot -> Fallback Cover
  const uploadedBannerUrl = resolveMediaUrl(dbGame?.bannerImage)
  const uploadedCoverUrl = resolveMediaUrl(dbGame?.coverImage)
  const bannerCoverUrl =
    uploadedBannerUrl ||
    dbGame?.bannerUrl ||
    igdbGame?.bannerUrl ||
    screenshots[0] ||
    uploadedCoverUrl ||
    dbGame?.coverUrl ||
    igdbGame?.coverUrl ||
    null

  // Sidebar compact landscape/square thumbnail:
  const sidebarThumbnailUrl =
    uploadedBannerUrl ||
    dbGame?.bannerUrl ||
    igdbGame?.bannerUrl ||
    screenshots[0] ||
    uploadedCoverUrl ||
    dbGame?.coverUrl ||
    igdbGame?.coverUrl ||
    null

  const cardCoverUrl = uploadedCoverUrl || dbGame?.coverUrl || igdbGame?.coverUrl || null

  const summary = dbGame?.shortDescription || igdbGame?.shortDescription || null
  const storyline =
    dbGame?.storyline ||
    igdbGame?.storyline ||
    (dbGame?.description && dbGame.description !== summary ? dbGame.description : null)
  const additionalNotes =
    dbGame?.description &&
    dbGame.description !== summary &&
    dbGame.description !== storyline
      ? dbGame.description
      : null

  const genres =
    dbGame?.genres && dbGame.genres.length > 0 ? dbGame.genres : igdbGame?.genres || []
  const platforms =
    dbGame?.platforms && dbGame.platforms.length > 0
      ? dbGame.platforms
      : igdbGame?.platforms || []

  const currentSlug = dbGame?.slug || igdbGame!.slug
  const developer = dbGame?.developer || igdbGame?.developer || null
  const publisher = dbGame?.publisher || igdbGame?.publisher || null
  const franchise = dbGame?.franchise || igdbGame?.franchise || null
  const series = dbGame?.series || igdbGame?.series || null

  const SUGGESTION_SELECT = {
    title: true,
    slug: true,
    igdbId: true,
    bannerUrl: true,
    coverUrl: true,
    screenshots: true,
    rating: true,
    releaseDate: true,
    genres: true,
  } as const

  const mapSuggestion = (rg: Partial<Game>): MappedSimilarGame => ({
    igdbId: rg.igdbId ?? undefined,
    title: rg.title || 'Untitled',
    slug: rg.slug || '',
    bannerUrl:
      resolveMediaUrl(rg.bannerImage) ||
      rg.bannerUrl ||
      rg.screenshots?.[0]?.url ||
      resolveMediaUrl(rg.coverImage) ||
      rg.coverUrl ||
      undefined,
    coverUrl: resolveMediaUrl(rg.coverImage) || rg.coverUrl || undefined,
    rating: rg.rating ?? undefined,
    releaseYear: rg.releaseDate ? new Date(rg.releaseDate).getFullYear() : undefined,
    genres: (rg.genres || []).slice(0, 2).join(', '),
  })

  // Curated Related / Series Games from Payload DB
  let manualRelated: Game[] = []
  if (dbGame?.relatedGames && dbGame.relatedGames.length > 0) {
    manualRelated = dbGame.relatedGames.filter(
      (item): item is Game => typeof item === 'object' && item !== null,
    )
  }

  // Parallel indexed queries for Same Company (Developer / Publisher) & Same Genres / Franchise
  let sameCompanyDocs: Game[] = []
  let sameGenreDocs: Game[] = []

  try {
    const companyFilters: Where[] = []
    if (developer) companyFilters.push({ developer: { equals: developer } })
    if (publisher) companyFilters.push({ publisher: { equals: publisher } })

    const genreOrFranchiseFilters: Where[] = []
    if (franchise) genreOrFranchiseFilters.push({ franchise: { equals: franchise } })
    if (series) genreOrFranchiseFilters.push({ series: { equals: series } })
    if (genres.length > 0) genreOrFranchiseFilters.push({ genres: { in: genres } })

    const [companyRes, genreRes] = await Promise.all([
      companyFilters.length > 0
        ? payload.find({
            collection: 'games',
            where: {
              and: [{ slug: { not_equals: currentSlug } }, { or: companyFilters }],
            },
            sort: '-rating',
            limit: 4,
            depth: 0,
            pagination: false,
            select: SUGGESTION_SELECT,
          })
        : Promise.resolve({ docs: [] as Game[] }),
      manualRelated.length === 0 && genreOrFranchiseFilters.length > 0
        ? payload.find({
            collection: 'games',
            where: {
              and: [{ slug: { not_equals: currentSlug } }, { or: genreOrFranchiseFilters }],
            },
            sort: '-rating',
            limit: 12,
            depth: 0,
            pagination: false,
            select: SUGGESTION_SELECT,
          })
        : Promise.resolve({ docs: [] as Game[] }),
    ])

    sameCompanyDocs = companyRes.docs as Game[]
    sameGenreDocs = genreRes.docs as Game[]
  } catch (err) {
    console.error('[/games/[slug]] Suggestion query failed:', err)
  }

  const sameCompanyCards: MappedSimilarGame[] = sameCompanyDocs
    .filter((d) => Boolean(d.slug))
    .slice(0, 4)
    .map(mapSuggestion)

  const companySlugSet = new Set(sameCompanyCards.map((c) => c.slug))

  // Rank genre/franchise matches by overlap count + rating, excluding currentSlug and sameCompanyCards
  const targetGenresLower = new Set(genres.map((g) => g.toLowerCase()))
  const rankedRelatedDocs =
    manualRelated.length > 0
      ? manualRelated
      : [...sameGenreDocs]
          .filter((d) => d.slug && d.slug !== currentSlug && !companySlugSet.has(d.slug))
          .sort((a, b) => {
            const aOverlap = (a.genres || []).filter((g) =>
              targetGenresLower.has(g.toLowerCase()),
            ).length
            const bOverlap = (b.genres || []).filter((g) =>
              targetGenresLower.has(g.toLowerCase()),
            ).length
            if (bOverlap !== aOverlap) return bOverlap - aOverlap
            return Number(b.rating || 0) - Number(a.rating || 0)
          })
          .slice(0, 4)

  const relatedCards: MappedSimilarGame[] = rankedRelatedDocs.map(mapSuggestion)

  // Merge Same Company + Same Genres/Franchise + IGDB Similar Games into one deduplicated "Similar Games You May Like" list
  const igdbSimilar: MappedSimilarGame[] =
    dbGame?.similarGames && dbGame.similarGames.length > 0
      ? dbGame.similarGames.map((sg) => ({
          igdbId: sg.igdbId ?? undefined,
          title: sg.title,
          slug: sg.slug,
          bannerUrl: sg.bannerUrl ?? undefined,
          coverUrl: sg.coverUrl ?? undefined,
          rating: sg.rating ?? undefined,
          releaseYear: sg.releaseYear ?? undefined,
          genres: sg.genres ?? undefined,
        }))
      : igdbGame?.similarGames || []

  const seenSlugs = new Set<string>([currentSlug])
  const similarGames: MappedSimilarGame[] = []

  for (const item of [...relatedCards, ...sameCompanyCards, ...igdbSimilar]) {
    if (!item.slug || seenSlugs.has(item.slug)) continue
    seenSlugs.add(item.slug)
    similarGames.push(item)
    if (similarGames.length >= 8) break
  }

  return {
    title: dbGame?.title || igdbGame!.title,
    slug: currentSlug,
    igdbId: dbGame?.igdbId ?? igdbGame?.igdbId ?? null,
    cloudinaryPublicId: dbGame?.cloudinaryPublicId || null,
    bannerCoverUrl,
    sidebarThumbnailUrl,
    cardCoverUrl,
    screenshots,
    summary,
    storyline,
    additionalNotes,
    releaseDate: dbGame?.releaseDate || igdbGame?.releaseDate || null,
    rating: dbGame?.rating ?? igdbGame?.rating ?? null,
    developer,
    publisher,
    franchise,
    series,
    genres,
    platforms,
    featured: Boolean(dbGame?.featured),
    similarGames,
  }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const game = await resolveGameData(slug)

  if (!game) {
    return {
      title: 'Game Not Found | KPWiki',
    }
  }

  const title = `${game.title} — Game Wiki, Story & Details`
  const description =
    game.summary || `Explore ${game.title} story, platforms, developer info, and screenshots.`
  const ogImage = resolveOgImage(game.bannerCoverUrl || game.cardCoverUrl)
  const url = `${SITE_URL}/games/${game.slug}`

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      siteName: 'KPWiki',
      title: `${game.title} | KPWiki`,
      description,
      url,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${game.title} cover`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${game.title} | KPWiki`,
      description,
      images: [ogImage],
    },
  }
}

function LandscapeGameCard({ item }: { item: MappedSimilarGame }) {
  const wideImage = item.bannerUrl || item.coverUrl

  return (
    <Link
      href={`/games/${item.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#121722] transition hover:border-red-500/60 hover:bg-[#161d2b]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black/60">
        {wideImage ? (
          <Image
            src={wideImage}
            alt={item.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 320px"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FaGamepad className="text-3xl text-white/15" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

        {item.rating != null && (
          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-black/40 bg-black/75 px-2 py-0.5 text-xs font-bold text-yellow-400 backdrop-blur-sm">
            <FiStar className="fill-yellow-400 text-yellow-400" size={11} />
            {Number(item.rating).toFixed(1)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-red-400">
            {item.title}
          </h3>
          {item.genres && (
            <p className="mt-1 line-clamp-1 text-xs text-gray-400">{item.genres}</p>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between text-xs text-gray-500">
          <span>{item.releaseYear || 'TBA'}</span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-red-500 group-hover:text-red-400">
            View <FiChevronRight size={12} />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default async function GameDetailsPage({ params }: Props) {
  const { slug } = await params
  const game = await resolveGameData(slug)

  if (!game) {
    notFound()
  }

  const formattedReleaseDate = game.releaseDate
    ? new Date(game.releaseDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'TBA'

  const seriesLabel =
    game.series && game.franchise && game.series !== game.franchise
      ? `${game.franchise} • ${game.series}`
      : game.series || game.franchise || null

  return (
    <main className="min-h-screen bg-[#06080d] pb-20 text-white">
      {/* ─── FULL-WIDTH WIDE BANNER COVER PHOTO (NO VERTICAL POSTER) ─── */}
      <section className="relative w-full overflow-hidden border-b border-white/10 bg-[#090c13]">
        {/* Unblurred Wide 16:9 Cover Artwork Container */}
        <div className="relative h-[380px] w-full sm:h-[460px] lg:h-[540px]">
          <GameBannerHeroImage
            bannerUrl={game.bannerCoverUrl}
            cloudinaryPublicId={game.cloudinaryPublicId}
            title={game.title}
          />

          {/* Cinematic dark vignette overlays so cover artwork stays crisp & readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06080d] via-[#06080d]/55 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06080d]/90 via-[#06080d]/40 to-transparent" />

          {/* Top Navigation Bar inside Banner */}
          <div className="absolute inset-x-0 top-0 z-20 mx-auto flex max-w-[1440px] items-center justify-between px-4 pt-6 sm:px-6 lg:px-10">
            <Link
              href="/games"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/55 px-3.5 py-2 text-xs font-bold text-gray-200 backdrop-blur-md transition hover:border-red-500 hover:bg-red-600 hover:text-white"
            >
              <FiArrowLeft size={14} />
              ALL GAMES
            </Link>

            <div className="flex items-center gap-2">
              {seriesLabel && (
                <span className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-black/55 px-3 py-2 text-xs font-semibold text-gray-200 backdrop-blur-md sm:inline-flex">
                  <FiFolder className="text-red-500" size={13} />
                  {seriesLabel}
                </span>
              )}
              {game.featured && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-400/35 bg-black/65 px-3 py-2 text-xs font-bold text-yellow-400 backdrop-blur-md">
                  <FiAward size={14} />
                  Featured Pick
                </span>
              )}
            </div>
          </div>

          {/* Bottom Hero Title & Metadata Overlay */}
          <div className="absolute inset-x-0 bottom-0 z-20 mx-auto max-w-[1440px] px-4 pb-8 sm:px-6 lg:px-10 lg:pb-10">
            <div className="max-w-4xl space-y-4">
              {/* Genre & Franchise Pills */}
              <div className="flex flex-wrap items-center gap-2">
                {game.franchise && (
                  <span className="rounded-md bg-red-600 px-2.5 py-1 text-[11px] font-black uppercase tracking-wider text-white">
                    {game.franchise}
                  </span>
                )}
                {game.genres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md border border-white/15 bg-black/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gray-200 backdrop-blur-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>

              {/* Game Title */}
              <h1 className="text-3xl font-black uppercase tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                {game.title}
              </h1>

              {/* Quick Badges: Rating, Release Date, Developer */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs sm:text-sm">
                {game.rating != null && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-400/30 bg-black/70 px-3.5 py-2 backdrop-blur-md">
                    <FiStar className="fill-yellow-400 text-yellow-400" size={15} />
                    <span className="font-black text-yellow-400">
                      {Number(game.rating).toFixed(1)}
                    </span>
                    <span className="text-xs text-gray-400">/ 10</span>
                  </div>
                )}

                <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/65 px-3.5 py-2 text-gray-200 backdrop-blur-md">
                  <FiCalendar className="text-red-500" size={14} />
                  <span className="font-semibold">{formattedReleaseDate}</span>
                </div>

                {game.developer && (
                  <div className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/65 px-3.5 py-2 text-gray-200 backdrop-blur-md">
                    <FiCpu className="text-red-500" size={14} />
                    <span className="font-semibold">{game.developer}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PLATFORM RIBBON BAR ──────────────────────────────────────── */}
      {game.platforms.length > 0 && (
        <div className="border-b border-white/10 bg-[#0b0f17]">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2.5 px-4 py-3.5 sm:px-6 lg:px-10">
            <span className="mr-2 text-[11px] font-black uppercase tracking-widest text-gray-400">
              Platforms:
            </span>
            {game.platforms.map((platform) => (
              <Link
                key={platform}
                href={`/games?platform=${platform}`}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-gray-200 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-white"
              >
                <span className="text-red-500">{getPlatformIcon(platform)}</span>
                {PLATFORM_LABELS[platform] || platform.toUpperCase()}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ─── MAIN CONTENT + GAME INFO SIDEBAR ────────────────────────── */}
      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-10">
        {/* LEFT COLUMN: Overview, Storyline, Screenshots, Related/Similar Games */}
        <div className="space-y-8">
          {/* Overview / Summary */}
          {game.summary && (
            <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                <FiFileText className="text-red-500" />
                Overview
              </h2>
              <p className="whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-base">
                {game.summary}
              </p>
            </section>
          )}

          {/* Storyline */}
          {game.storyline && (
            <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                <FiBookOpen className="text-red-500" />
                Storyline
              </h2>
              <p className="whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-base">
                {game.storyline}
              </p>
            </section>
          )}

          {/* Optional Editorial Wiki Notes */}
          {game.additionalNotes && (
            <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
              <h2 className="mb-4 flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                <FiCompass className="text-red-500" />
                Gameplay &amp; Notes
              </h2>
              <p className="whitespace-pre-line text-sm leading-7 text-gray-300 sm:text-base">
                {game.additionalNotes}
              </p>
            </section>
          )}

          {/* Screenshots Gallery */}
          <GameScreenshotsGallery screenshots={game.screenshots} title={game.title} />

          {/* Similar Games You May Like */}
          {game.similarGames.length > 0 && (
            <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                  <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                  <FiGrid className="text-red-500" />
                  Similar Games You May Like
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {game.similarGames.slice(0, 8).map((item) => (
                  <LandscapeGameCard key={item.slug} item={item} />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* RIGHT SIDEBAR: Landscape Thumbnail + Required Game Info Card */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118]">
            {/* Compact Landscape Cover Thumbnail at top of Game Info Card */}
            <div className="relative aspect-video w-full overflow-hidden border-b border-white/10 bg-black">
              <GameSidebarThumbnail
                thumbnailUrl={game.sidebarThumbnailUrl}
                cloudinaryPublicId={game.cloudinaryPublicId}
                title={game.title}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1118] via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="rounded bg-black/75 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-red-400 backdrop-blur-sm">
                  Game Info
                </span>
                {game.rating != null && (
                  <span className="inline-flex items-center gap-1 rounded bg-black/75 px-2.5 py-1 text-xs font-black text-yellow-400 backdrop-blur-sm">
                    <FiStar className="fill-yellow-400 text-yellow-400" size={12} />
                    {Number(game.rating).toFixed(1)} / 10
                  </span>
                )}
              </div>
            </div>

            <div className="p-6">
              <h2 className="mb-4 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-white">
                <span className="inline-block h-4 w-1 rounded-full bg-red-500" />
                Required Details
              </h2>

              <dl className="divide-y divide-white/10 text-sm">
                <div className="flex items-start justify-between gap-4 py-3 first:pt-0">
                  <dt className="flex items-center gap-2 text-gray-400">
                    <FiCalendar className="shrink-0 text-red-500" size={14} />
                    Release Date
                  </dt>
                  <dd className="text-right font-semibold text-white">{formattedReleaseDate}</dd>
                </div>

                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-gray-400">
                    <FiCpu className="shrink-0 text-red-500" size={14} />
                    Developer
                  </dt>
                  <dd className="text-right font-semibold text-white">
                    {game.developer || 'Unknown'}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-gray-400">
                    <FiUsers className="shrink-0 text-red-500" size={14} />
                    Publisher
                  </dt>
                  <dd className="text-right font-semibold text-white">
                    {game.publisher || 'Unknown'}
                  </dd>
                </div>

                {(game.franchise || game.series) && (
                  <div className="flex items-start justify-between gap-4 py-3">
                    <dt className="flex items-center gap-2 text-gray-400">
                      <FiFolder className="shrink-0 text-red-500" size={14} />
                      Series / Franchise
                    </dt>
                    <dd className="text-right font-semibold text-white">
                      {seriesLabel}
                    </dd>
                  </div>
                )}

                <div className="flex items-start justify-between gap-4 py-3">
                  <dt className="flex items-center gap-2 text-gray-400">
                    <FiStar className="shrink-0 text-red-500" size={14} />
                    IGDB Rating
                  </dt>
                  <dd className="text-right font-bold text-yellow-400">
                    {game.rating != null ? `${Number(game.rating).toFixed(1)} / 10` : 'Not Rated'}
                  </dd>
                </div>

                <div className="py-3">
                  <dt className="mb-2 flex items-center gap-2 text-gray-400">
                    <FiTag className="shrink-0 text-red-500" size={14} />
                    Genres
                  </dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {game.genres.length > 0 ? (
                      game.genres.map((genre) => (
                        <span
                          key={genre}
                          className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-gray-200"
                        >
                          {genre}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">N/A</span>
                    )}
                  </dd>
                </div>

                <div className="py-3 last:pb-0">
                  <dt className="mb-2 flex items-center gap-2 text-gray-400">
                    <FiLayers className="shrink-0 text-red-500" size={14} />
                    Platforms
                  </dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {game.platforms.length > 0 ? (
                      game.platforms.map((platform) => (
                        <span
                          key={platform}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-gray-200"
                        >
                          <span className="text-red-500">{getPlatformIcon(platform)}</span>
                          {PLATFORM_LABELS[platform] || platform.toUpperCase()}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-500">N/A</span>
                    )}
                  </dd>
                </div>
              </dl>

              {game.igdbId && (
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[11px] text-gray-500">
                  <span>Source: IGDB API</span>
                  <span>ID #{game.igdbId}</span>
                </div>
              )}
            </div>
          </section>
        </aside>
      </div>
    </main>
  )
}
