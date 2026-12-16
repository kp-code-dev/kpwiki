import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Game, Media } from '@/payload-types'
import {
  FaFire,
  FaStar,
  FaWindows,
  FaPlaystation,
  FaXbox,
  FaChevronRight,
  FaGamepad,
  FaBook,
  FaSearch,
  FaShieldAlt,
  FaTrophy,
} from 'react-icons/fa'
import { BsGridFill, BsNintendoSwitch } from 'react-icons/bs'
import { FiBookOpen, FiClock, FiCompass } from 'react-icons/fi'

interface HomePageProps {
  games: Game[]
  topRatedGames?: Game[]
  guideGames?: Game[]
  featuredGame: Game | null
}

const platforms = [
  { label: 'PC (Windows)', icon: <FaWindows size={26} />, href: '/games?platform=pc' },
  { label: 'PlayStation', icon: <FaPlaystation size={26} />, href: '/games?platform=ps5' },
  { label: 'Xbox', icon: <FaXbox size={26} />, href: '/games?platform=xbox-series' },
  { label: 'Nintendo Switch', icon: <BsNintendoSwitch size={24} />, href: '/games?platform=switch' },
  { label: 'All Platforms', icon: <BsGridFill size={24} />, href: '/platforms' },
]

const features = [
  {
    icon: <FaGamepad size={26} className="text-red-500" />,
    title: 'DETAILED GAME INFO',
    desc: 'Story, Gameplay, Franchises, Screenshots and much more.',
  },
  {
    icon: <FaBook size={26} className="text-red-500" />,
    title: 'PLATFORMS COVERED',
    desc: 'PC, PlayStation, Xbox, Switch & Mobile in one place.',
  },
  {
    icon: <FaSearch size={26} className="text-red-500" />,
    title: 'WELL RESEARCHED',
    desc: 'Accurate and up-to-date IGDB-backed information.',
  },
  {
    icon: <FaShieldAlt size={26} className="text-red-500" />,
    title: 'EASY TO EXPLORE',
    desc: 'Clean design, fast search, and user-friendly wiki.',
  },
]

const featuredGuidesPreview = [
  {
    slug: 'elden-ring-complete-walkthrough',
    title: 'Elden Ring Complete Walkthrough',
    category: 'Walkthrough',
    readTime: '45 min read',
    difficulty: 'Intermediate',
    gameSlug: 'elden-ring',
  },
  {
    slug: 'cyberpunk-2077-tips-and-tricks',
    title: 'Cyberpunk 2077 Pro Tips & Builds',
    category: 'Tips & Tricks',
    readTime: '20 min read',
    difficulty: 'Beginner',
    gameSlug: 'cyberpunk-2077',
  },
  {
    slug: 'god-of-war-ragnarok-100-guide',
    title: 'God of War Ragnarök 100% Guide',
    category: 'Completionist',
    readTime: '60 min read',
    difficulty: 'Advanced',
    gameSlug: 'god-of-war-ragnarok',
  },
  {
    slug: 'gta-v-money-making-guide',
    title: 'GTA V Ultimate Money Making Guide',
    category: 'Strategy Guide',
    readTime: '22 min read',
    difficulty: 'Beginner',
    gameSlug: 'gta-v',
  },
]

function resolveMedia(media?: (string | null) | Media): string | null {
  if (media && typeof media === 'object' && (media as Media).url) {
    return (media as Media).url!
  }
  return null
}

function getCloudinaryUrl(publicId: string, width = 800): string {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  if (!cloudName) return publicId
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,g_auto,w_${width},f_auto,q_auto/${publicId}`
}

function getBannerUrl(game?: Game | null): string | null {
  if (!game) return null
  return (
    resolveMedia(game.bannerImage) ||
    game.bannerUrl ||
    game.screenshots?.[0]?.url ||
    resolveMedia(game.coverImage) ||
    game.coverUrl ||
    (game.cloudinaryPublicId ? getCloudinaryUrl(game.cloudinaryPublicId, 1280) : null)
  )
}

function getCardCoverUrl(game?: Game | null): string | null {
  if (!game) return null
  return (
    resolveMedia(game.coverImage) ||
    game.coverUrl ||
    resolveMedia(game.bannerImage) ||
    game.bannerUrl ||
    (game.cloudinaryPublicId ? getCloudinaryUrl(game.cloudinaryPublicId, 640) : null)
  )
}

function GameCardArtwork({
  game,
  landscape = false,
  className = '',
  sizes = '(max-width: 640px) 46vw, 340px',
  priority = false,
}: {
  game: Game
  landscape?: boolean
  className?: string
  sizes?: string
  priority?: boolean
}) {
  const src = landscape ? getBannerUrl(game) : getCardCoverUrl(game)

  if (src) {
    return (
      <Image
        src={src}
        alt={game.title}
        fill
        priority={priority}
        loading={priority ? 'eager' : 'lazy'}
        quality={75}
        sizes={sizes}
        className={`object-cover ${className}`}
      />
    )
  }

  return (
    <div className={`flex h-full w-full items-center justify-center bg-white/5 ${className}`}>
      <FaGamepad className="text-4xl text-white/20" />
    </div>
  )
}

export function HomePage({
  games,
  topRatedGames: topRatedProp,
  guideGames: guideGamesProp,
  featuredGame,
}: HomePageProps) {
  const popularGames = games.slice(0, 7)
  const topRatedGames =
    topRatedProp ??
    [...games].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0)).slice(0, 4)
  const guideLookupGames = guideGamesProp ?? games

  const featuredHeroBanner = getBannerUrl(featuredGame)

  return (
    <div className="min-h-screen bg-[#05080c] text-white">
      {/* ─── HERO ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#05080c]">
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#05080c] via-[#05080c]/85 to-transparent" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#05080c] via-transparent to-black/30" />

        {featuredHeroBanner ? (
          <div className="absolute inset-0 z-0">
            <Image
              src={featuredHeroBanner}
              alt={featuredGame!.title}
              fill
              priority
              fetchPriority="high"
              loading="eager"
              quality={75}
              sizes="100vw"
              className="object-cover object-center opacity-45"
            />
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#1a0a0a] via-[#0d0d1a] to-[#05080c]" />
        )}

        <div className="relative z-20 mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid min-h-[520px] grid-cols-1 items-center gap-8 py-16 md:grid-cols-[1.2fr_0.8fr] lg:min-h-[580px]">
            {/* LEFT — Headline */}
            <div className="flex flex-col gap-5">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Explore. Discover. Know Games.
              </p>

              <h1 className="text-4xl font-black leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
                YOUR ULTIMATE
                <br />
                <span className="text-red-500">GAME DATABASE</span>
              </h1>

              <p className="max-w-md text-sm leading-7 text-gray-300 sm:text-base">
                Find detailed information about your favorite games. Storyline, Gameplay,
                Developers, Platforms, Walkthrough Guides, and more.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/games"
                  className="inline-flex items-center gap-2 rounded-md bg-red-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500 sm:text-sm"
                >
                  EXPLORE GAMES <FaChevronRight size={11} />
                </Link>
                <Link
                  href="/guides"
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-gray-200 transition hover:border-red-500/60 hover:bg-red-500/10 hover:text-white md:backdrop-blur-sm sm:text-sm"
                >
                  BROWSE GUIDES
                </Link>
              </div>
            </div>

            {/* RIGHT — Game of the Week Card */}
            {featuredGame && (
              <div className="flex md:justify-end">
                <div className="w-full max-w-xs rounded-2xl border border-white/15 bg-[#0c1017]/95 p-4 shadow-2xl md:bg-[#0c1017]/90 md:backdrop-blur-md">
                  <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-red-500">
                    <FaFire /> Game of the Week
                  </div>

                  <div className="relative mb-3.5 aspect-video overflow-hidden rounded-xl border border-white/10 bg-black/50">
                    <GameCardArtwork
                      game={featuredGame}
                      landscape
                      priority
                      sizes="320px"
                    />
                  </div>

                  <p className="line-clamp-1 text-base font-bold text-white">
                    {featuredGame.title}
                  </p>
                  <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                    {featuredGame.genres?.slice(0, 3).join(', ') || 'Featured Game'}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-sm">
                    <span className="inline-flex items-center gap-1 font-bold text-red-500">
                      <FaStar size={12} />
                      {featuredGame.rating ? (featuredGame.rating / 2).toFixed(1) : '—'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {featuredGame.releaseDate
                        ? new Date(featuredGame.releaseDate).getFullYear()
                        : ''}
                    </span>
                  </div>

                  <Link
                    href={`/games/${featuredGame.slug}`}
                    className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-red-500 transition hover:text-red-400"
                  >
                    VIEW DETAILS <FaChevronRight size={10} />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── BROWSE BY PLATFORM ───────────────────────────────────── */}
      <section className="border-y border-white/10 bg-[#05080c] py-10">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 text-sm font-black uppercase tracking-wider text-white">
              <span className="inline-block h-4 w-1 rounded-full bg-red-500" />
              Browse by Platform
            </h2>
            <Link
              href="/platforms"
              className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400"
            >
              VIEW ALL <FaChevronRight size={10} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {platforms.map((p) => (
              <Link
                key={p.label}
                href={p.href}
                className="flex flex-col items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] py-5 text-gray-300 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-white"
              >
                {p.icon}
                <span className="text-center text-xs font-semibold">{p.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── POPULAR GAMES ────────────────────────────────────────── */}
      <section className="py-12">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 text-sm font-black uppercase tracking-wider text-white">
              <span className="inline-block h-4 w-1 rounded-full bg-red-500" />
              Popular Games
            </h2>
            <Link
              href="/games?category=popular"
              className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400"
            >
              VIEW ALL <FaChevronRight size={10} />
            </Link>
          </div>

          {popularGames.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
              {popularGames.map((game) => (
                <Link
                  key={game.id}
                  href={`/games/${game.slug}`}
                  className="group flex flex-col gap-2"
                >
                  <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-white/5 transition group-hover:border-red-500/60">
                    <GameCardArtwork
                      game={game}
                      sizes="(max-width: 640px) 46vw, (max-width: 1024px) 24vw, 190px"
                      className="transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100" />
                  </div>

                  <div>
                    <p className="line-clamp-1 text-xs font-bold text-white transition group-hover:text-red-400">
                      {game.title}
                    </p>
                    {game.rating != null && (
                      <div className="mt-1 flex items-center gap-1 text-red-500">
                        <FaStar size={10} />
                        <span className="text-xs font-bold">
                          {(game.rating / 2).toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-white/10 py-16 text-center">
              <FaGamepad className="mx-auto mb-4 text-4xl text-white/20" />
              <p className="text-sm text-gray-500">
                No games yet.{' '}
                <Link href="/kp-panel-x7" className="text-red-500 underline">
                  Add games from admin
                </Link>{' '}
                to see them here.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ─── TOP RATED SPOTLIGHT (WIDE LANDSCAPE CARDS) ───────────── */}
      {topRatedGames.length > 0 && (
        <section className="border-t border-white/10 bg-[#070a10] py-12 [content-visibility:auto] [contain-intrinsic-size:1px_420px]">
          <div className="mx-auto max-w-[1440px] px-6 md:px-10">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="flex items-center gap-2.5 text-sm font-black uppercase tracking-wider text-white">
                <span className="inline-block h-4 w-1 rounded-full bg-red-500" />
                <FaTrophy className="text-red-500" size={14} />
                Top Rated Masterpieces
              </h2>
              <Link
                href="/games?category=top-rated"
                className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400"
              >
                VIEW TOP RATED <FaChevronRight size={10} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {topRatedGames.map((game) => (
                <Link
                  key={game.id}
                  href={`/games/${game.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#0d1118] transition hover:border-red-500/60"
                >
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <GameCardArtwork
                      game={game}
                      landscape
                      sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 330px"
                      className="transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    {game.rating != null && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-black/75 px-2.5 py-1 text-xs font-black text-yellow-400 backdrop-blur-sm">
                        <FaStar size={11} />
                        {game.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-red-400">
                      {game.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                      {game.developer || game.genres?.slice(0, 2).join(', ') || 'Acclaimed Game'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── FEATURED GUIDES & WALKTHROUGHS PREVIEW ───────────────── */}
      <section className="border-t border-white/10 py-12 [content-visibility:auto] [contain-intrinsic-size:1px_420px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 text-sm font-black uppercase tracking-wider text-white">
              <span className="inline-block h-4 w-1 rounded-full bg-red-500" />
              <FiBookOpen className="text-red-500" size={15} />
              Featured Gaming Guides
            </h2>
            <Link
              href="/guides"
              className="flex items-center gap-1 text-xs font-bold text-red-500 hover:text-red-400"
            >
              ALL GUIDES <FaChevronRight size={10} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featuredGuidesPreview.map((guide) => {
              const matchedGame = guideLookupGames.find(
                (g) =>
                  g.slug === guide.gameSlug ||
                  g.title.toLowerCase().includes(guide.gameSlug.replace(/-/g, ' ')),
              )

              return (
                <Link
                  key={guide.slug}
                  href={`/guides?guide=${guide.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#0c1018] p-4 transition hover:border-red-500/60 hover:bg-[#111723]"
                >
                  <div>
                    <div className="relative mb-3.5 aspect-video overflow-hidden rounded-lg border border-white/10 bg-black">
                      {matchedGame ? (
                        <GameCardArtwork
                          game={matchedGame}
                          landscape
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 330px"
                          className="transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-red-950/40 to-black">
                          <FiCompass className="text-3xl text-red-500/40" />
                        </div>
                      )}
                      <span className="absolute left-2.5 top-2.5 rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                        {guide.category}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 text-sm font-bold text-white transition group-hover:text-red-400">
                      {guide.title}
                    </h3>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-gray-400">
                    <span>{guide.difficulty}</span>
                    <span className="inline-flex items-center gap-1">
                      <FiClock size={12} />
                      {guide.readTime}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─── FEATURES BAR ─────────────────────────────────────────── */}
      <section className="border-t border-white/10 bg-white/[0.02] py-10 [content-visibility:auto] [contain-intrinsic-size:1px_240px]">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10">
                  {f.icon}
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wider text-white">{f.title}</p>
                  <p className="mt-1 text-xs leading-5 text-gray-400">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
