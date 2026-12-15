'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { CldImage } from 'next-cloudinary'

import type { Game, Media } from '@/payload-types'
import gamesCollage from '@/assets/games-college.png'

import {
  FiSearch,
  FiSliders,
  FiGrid,
  FiList,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiStar,
  FiLayers,
  FiMonitor,
  FiTag,
  FiAward,
  FiTrendingUp,
  FiClock,
  FiZap,
  FiCompass,
  FiBookOpen,
  FiTarget,
  FiCpu,
  FiActivity,
  FiEye,
  FiRotateCcw,
} from 'react-icons/fi'
import { FaAndroid, FaApple, FaFire, FaGamepad, FaPlaystation, FaXbox } from 'react-icons/fa'
import { BsNintendoSwitch } from 'react-icons/bs'

type Props = {
  games: Game[]
}

const categories = [
  { label: 'All Games', slug: 'all', icon: FiGrid },
  { label: 'Popular Games', slug: 'popular', icon: FiTrendingUp },
  { label: 'Upcoming Games', slug: 'upcoming', icon: FiClock },
  { label: 'Top Rated Games', slug: 'top-rated', icon: FiAward },
]

const platformOptions = [
  { label: 'PC (Windows)', value: 'pc', icon: FiMonitor },
  { label: 'PlayStation 5', value: 'ps5', icon: FaPlaystation },
  { label: 'PlayStation 4', value: 'ps4', icon: FaPlaystation },
  { label: 'Xbox Series X|S', value: 'xbox-series', icon: FaXbox },
  { label: 'Xbox One', value: 'xbox-one', icon: FaXbox },
  { label: 'Nintendo Switch', value: 'switch', icon: BsNintendoSwitch },
  { label: 'Android', value: 'android', icon: FaAndroid },
  { label: 'iOS', value: 'ios', icon: FaApple },
]

const genreOptions = [
  { label: 'Action', match: 'action', icon: FiZap },
  { label: 'Adventure', match: 'adventure', icon: FiCompass },
  { label: 'RPG', match: 'role-playing', altMatch: 'rpg', icon: FiBookOpen },
  { label: 'Shooter', match: 'shooter', icon: FiTarget },
  { label: 'Racing', match: 'racing', icon: FiActivity },
  { label: 'Strategy', match: 'strategy', icon: FiCpu },
  { label: 'Puzzle', match: 'puzzle', icon: FiEye },
  { label: 'Sport', match: 'sport', icon: FiAward },
]

const PAGE_SIZE = 20

function getPaginationItems(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 8) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }

  if (currentPage <= 3 || currentPage >= totalPages - 2) {
    return [1, 2, 3, 4, 'ellipsis', totalPages - 2, totalPages - 1, totalPages]
  }

  if (currentPage === 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', totalPages - 2, totalPages - 1, totalPages]
  }

  if (currentPage === totalPages - 3) {
    return [
      1,
      2,
      3,
      'ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ]
  }

  return [
    1,
    2,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    totalPages - 1,
    totalPages,
  ]
}

export default function GamesPageClient({ games }: Props) {
  const searchParams = useSearchParams()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sort, setSort] = useState('rating')
  const [modalOpen, setModalOpen] = useState(false)
  const [page, setPage] = useState(1)

  const [releaseYear, setReleaseYear] = useState('')
  const [minRating, setMinRating] = useState('')
  const [developer, setDeveloper] = useState('')
  const [publisher, setPublisher] = useState('')
  const [featuredOnly, setFeaturedOnly] = useState(false)

  // Sync URL query params (?category=..., ?platform=..., ?genre=..., ?q=...)
  useEffect(() => {
    const qParam = searchParams.get('q')
    const catParam = searchParams.get('category')
    const platParam = searchParams.get('platform')
    const genreParam = searchParams.get('genre')

    if (qParam !== null) setSearch(qParam)
    if (catParam && categories.some((c) => c.slug === catParam)) {
      setSelectedCategory(catParam)
    }
    if (platParam) {
      setSelectedPlatforms([platParam.toLowerCase()])
    }
    if (genreParam) {
      setSelectedGenres([genreParam])
    }
    setPage(1)
  }, [searchParams])

  const toggleValue = (
    value: string,
    selected: string[],
    setSelected: (values: string[]) => void,
  ) => {
    setPage(1)
    setSelected(
      selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value],
    )
  }

  const filteredGames = useMemo(() => {
    let result = [...games]

    if (search.trim()) {
      const query = search.toLowerCase()
      result = result.filter((game) =>
        [
          game.title,
          game.shortDescription,
          game.developer,
          game.publisher,
          game.franchise,
          game.series,
          ...(game.genres || []),
          ...(game.platforms || []),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query)),
      )
    }

    if (selectedPlatforms.length) {
      result = result.filter((game) =>
        selectedPlatforms.some((platformVal) =>
          (game.platforms || []).some((p) => String(p).toLowerCase() === platformVal.toLowerCase()),
        ),
      )
    }

    if (selectedGenres.length) {
      result = result.filter((game) =>
        selectedGenres.some((selectedLabel) => {
          const opt = genreOptions.find(
            (g) => g.label.toLowerCase() === selectedLabel.toLowerCase(),
          )
          return (game.genres || []).some((item) => {
            const lower = String(item).toLowerCase()
            if (opt) {
              return (
                lower.includes(opt.match) ||
                (opt.altMatch ? lower.includes(opt.altMatch) : false) ||
                lower.includes(selectedLabel.toLowerCase())
              )
            }
            return lower.includes(selectedLabel.toLowerCase())
          })
        }),
      )
    }

    if (selectedCategory === 'popular') {
      result = result.filter((game) => Number(game.rating || 0) >= 8.2)
    } else if (selectedCategory === 'top-rated') {
      result = result.filter((game) => Number(game.rating || 0) >= 8.8)
    } else if (selectedCategory === 'upcoming') {
      const upcoming = result.filter(
        (game) => game.releaseDate && new Date(game.releaseDate) > new Date(),
      )
      // Fallback to newest releases if no strictly future dates are in DB
      if (upcoming.length > 0) {
        result = upcoming
      } else {
        result = [...result].sort(
          (a, b) =>
            new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime(),
        )
      }
    }

    if (releaseYear) {
      result = result.filter(
        (game) =>
          game.releaseDate && new Date(game.releaseDate).getFullYear() === Number(releaseYear),
      )
    }

    if (minRating) {
      result = result.filter((game) => Number(game.rating || 0) >= Number(minRating))
    }

    if (developer.trim()) {
      result = result.filter((game) =>
        String(game.developer || '')
          .toLowerCase()
          .includes(developer.toLowerCase()),
      )
    }

    if (publisher.trim()) {
      result = result.filter((game) =>
        String(game.publisher || '')
          .toLowerCase()
          .includes(publisher.toLowerCase()),
      )
    }

    if (featuredOnly) {
      result = result.filter((game) => Boolean(game.featured))
    }

    if (sort === 'rating') {
      result.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
    } else if (sort === 'newest') {
      result.sort(
        (a, b) =>
          new Date(b.releaseDate || b.createdAt).getTime() -
          new Date(a.releaseDate || a.createdAt).getTime(),
      )
    } else if (sort === 'oldest') {
      result.sort(
        (a, b) =>
          new Date(a.releaseDate || a.createdAt).getTime() -
          new Date(b.releaseDate || b.createdAt).getTime(),
      )
    } else if (sort === 'title') {
      result.sort((a, b) => a.title.localeCompare(b.title))
    }

    return result
  }, [
    games,
    search,
    selectedCategory,
    selectedPlatforms,
    selectedGenres,
    releaseYear,
    minRating,
    developer,
    publisher,
    featuredOnly,
    sort,
  ])

  const totalPages = Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginatedGames = filteredGames.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )
  const paginationItems = useMemo(
    () => getPaginationItems(currentPage, totalPages),
    [currentPage, totalPages],
  )

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const resetAll = () => {
    setSearch('')
    setSelectedCategory('all')
    setSelectedPlatforms([])
    setSelectedGenres([])
    setReleaseYear('')
    setMinRating('')
    setDeveloper('')
    setPublisher('')
    setFeaturedOnly(false)
    setPage(1)
  }

  const activeAdvancedFilters = [
    releaseYear,
    minRating,
    developer,
    publisher,
    featuredOnly ? 'featured' : '',
  ].filter(Boolean).length

  const featuredGame = useMemo(
    () => games.find((g) => g.featured) || games[0] || null,
    [games],
  )

  const getLandscapeCover = (game: Game) => {
    if (game.bannerImage && typeof game.bannerImage === 'object' && (game.bannerImage as Media).url) {
      return (game.bannerImage as Media).url!
    }
    if (game.bannerUrl) return game.bannerUrl
    if (game.screenshots?.[0]?.url) return game.screenshots[0].url
    if (game.coverImage && typeof game.coverImage === 'object' && (game.coverImage as Media).url) {
      return (game.coverImage as Media).url!
    }
    if (game.coverUrl) return game.coverUrl
    return null
  }

  return (
    <main className="min-h-screen bg-[#07090e] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* ─── LEFT SIDEBAR ─────────────────────────────────────────── */}
          <aside className="order-2 space-y-7 lg:order-1">
            {/* Categories */}
            <section>
              <div className="mb-3 flex items-center gap-2">
                <FiLayers className="text-red-500" size={16} />
                <h2 className="text-xs font-black uppercase tracking-widest text-gray-200">
                  Categories
                </h2>
              </div>
              <div className="space-y-1">
                {categories.map(({ label, slug, icon: Icon }) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(slug)
                      setPage(1)
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      selectedCategory === slug
                        ? 'border border-red-500/30 bg-red-500/15 font-bold text-red-500'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            </section>

            {/* Platforms */}
            <section>
              <div className="mb-3.5 flex items-center gap-2">
                <FiMonitor className="text-red-500" size={16} />
                <h2 className="text-xs font-black uppercase tracking-widest text-gray-200">
                  Platforms
                </h2>
              </div>

              <div className="space-y-2.5">
                {platformOptions.map(({ label, value, icon: Icon }) => (
                  <label
                    key={value}
                    className="flex cursor-pointer items-center gap-3 text-sm text-gray-400 transition hover:text-white"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes(value)}
                      onChange={() => toggleValue(value, selectedPlatforms, setSelectedPlatforms)}
                      className="accent-red-500"
                    />
                    <Icon size={15} className="text-gray-500" />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* Genres */}
            <section>
              <div className="mb-3.5 flex items-center gap-2">
                <FiTag className="text-red-500" size={16} />
                <h2 className="text-xs font-black uppercase tracking-widest text-gray-200">
                  Genres
                </h2>
              </div>

              <div className="space-y-2.5">
                {genreOptions.map(({ label, icon: Icon }) => (
                  <label
                    key={label}
                    className="flex cursor-pointer items-center gap-3 text-sm text-gray-400 transition hover:text-white"
                  >
                    <input
                      type="checkbox"
                      checked={selectedGenres.includes(label)}
                      onChange={() => toggleValue(label, selectedGenres, setSelectedGenres)}
                      className="accent-red-500"
                    />
                    <Icon size={15} className="text-gray-500" />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </section>

            {/* Game of the Week Sidebar Card */}
            {featuredGame && (
              <section className="overflow-hidden rounded-xl border border-white/10 bg-[#0d1118]">
                <div className="p-4">
                  <div className="mb-3 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-red-500">
                    <FaFire size={13} />
                    Game of the Week
                  </div>

                  <div className="relative mb-3 aspect-video overflow-hidden rounded-lg border border-white/10 bg-black">
                    {getLandscapeCover(featuredGame) ? (
                      <Image
                        src={getLandscapeCover(featuredGame)!}
                        alt={featuredGame.title}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <FaGamepad className="text-2xl text-white/20" />
                      </div>
                    )}
                  </div>

                  <h3 className="line-clamp-1 text-sm font-bold text-white">
                    {featuredGame.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-gray-400">
                    {(featuredGame.genres || []).slice(0, 2).join(', ') || 'Featured Game'}
                    {featuredGame.releaseDate
                      ? ` • ${new Date(featuredGame.releaseDate).getFullYear()}`
                      : ''}
                  </p>

                  {featuredGame.rating != null && (
                    <div className="mt-2 flex items-center gap-1 text-xs font-bold text-red-400">
                      <FiStar className="fill-red-500 text-red-500" size={12} />
                      <span>{(featuredGame.rating / 2).toFixed(1)}</span>
                      <span className="text-gray-500">({featuredGame.rating}/10)</span>
                    </div>
                  )}

                  <Link
                    href={`/games/${featuredGame.slug}`}
                    className="mt-3 block rounded-md border border-red-500/40 bg-red-500/10 py-2 text-center text-xs font-bold uppercase tracking-wider text-red-400 transition hover:bg-red-600 hover:text-white"
                  >
                    VIEW DETAILS →
                  </Link>
                </div>
              </section>
            )}
          </aside>

          {/* ─── MAIN CONTENT ─────────────────────────────────────────── */}
          <section className="order-1 min-w-0 lg:order-2">
            {/* Hero Banner */}
            <div className="relative mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-8 sm:px-8 sm:py-10">
              <Image
                src={gamesCollage}
                alt="All Games banner"
                fill
                priority
                className="object-cover object-right opacity-35"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/85 to-transparent" />

              <div className="relative z-10 max-w-xl">
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-red-500">
                  KPWiki Game Encyclopedia
                </p>
                <h1 className="text-3xl font-black uppercase tracking-tight sm:text-4xl">
                  {categories.find((c) => c.slug === selectedCategory)?.label || 'All Games'}
                </h1>
                <p className="mt-2 text-sm text-gray-300">
                  Browse or search the games you love across PC, PlayStation, Xbox, Nintendo Switch,
                  and mobile.
                </p>
              </div>
            </div>

            {/* Search & Filter Controls Bar */}
            <div className="flex flex-col gap-3 xl:flex-row">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setPage(1)
                  }}
                  placeholder="Search games, franchises, developers, genres..."
                  className="w-full rounded-xl border border-white/10 bg-[#10141d] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#10141d] px-4 py-3 text-sm text-gray-200 transition hover:border-red-500"
                >
                  <FiSliders size={15} />
                  Filters
                  {activeAdvancedFilters > 0 && (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                      {activeAdvancedFilters}
                    </span>
                  )}
                </button>

                <div className="relative">
                  <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <select
                    value={sort}
                    onChange={(event) => {
                      setSort(event.target.value)
                      setPage(1)
                    }}
                    className="h-full appearance-none rounded-xl border border-white/10 bg-[#10141d] py-3 pl-4 pr-9 text-sm text-gray-200 outline-none focus:border-red-500"
                  >
                    <option value="rating">Sort: Top Rated</option>
                    <option value="newest">Sort: Newest Release</option>
                    <option value="oldest">Sort: Classic First</option>
                    <option value="title">Sort: Name A–Z</option>
                  </select>
                </div>

                {(search ||
                  selectedCategory !== 'all' ||
                  selectedPlatforms.length > 0 ||
                  selectedGenres.length > 0 ||
                  activeAdvancedFilters > 0) && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#10141d] px-3.5 py-3 text-xs font-bold text-gray-300 transition hover:border-red-500 hover:text-white"
                  >
                    <FiRotateCcw size={13} />
                    Reset
                  </button>
                )}

                <div className="flex rounded-xl border border-white/10 bg-[#10141d] p-1">
                  <button
                    type="button"
                    onClick={() => setView('grid')}
                    aria-label="Grid view"
                    className={`rounded-lg p-2.5 transition ${
                      view === 'grid'
                        ? 'bg-red-600 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <FiGrid size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('list')}
                    aria-label="List view"
                    className={`rounded-lg p-2.5 transition ${
                      view === 'list'
                        ? 'bg-red-600 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <FiList size={15} />
                  </button>
                </div>
              </div>
            </div>

            {/* Results Counter */}
            <div className="mb-5 mt-6 flex items-center justify-between text-xs text-gray-400 sm:text-sm">
              <p>
                Showing{' '}
                <span className="font-bold text-white">
                  {filteredGames.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, filteredGames.length)}
                </span>{' '}
                of <span className="font-bold text-white">{filteredGames.length}</span> games
              </p>
            </div>

            {/* Game Cards Grid / List */}
            {paginatedGames.length > 0 ? (
              <>
                <div
                  className={
                    view === 'grid'
                      ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'
                      : 'flex flex-col gap-3'
                  }
                >
                  {paginatedGames.map((game) => {
                    const coverSrc = getLandscapeCover(game)
                    const year = game.releaseDate
                      ? new Date(game.releaseDate).getFullYear()
                      : 'TBA'
                    const genreText = (game.genres || []).slice(0, 2).join(', ') || 'Game'
                    const starScore = game.rating ? (game.rating / 2).toFixed(1) : null

                    return (
                      <Link
                        key={game.id}
                        href={`/games/${game.slug}`}
                        className={`group overflow-hidden rounded-xl border border-white/10 bg-[#0d1118] transition hover:border-red-500/60 hover:bg-[#121824] ${
                          view === 'grid' ? 'flex flex-col' : 'flex items-center gap-4 p-3'
                        }`}
                      >
                        {/* Cover Artwork (Wide 16:9 / 4:3 card matching Games.png mockup) */}
                        <div
                          className={`relative shrink-0 overflow-hidden bg-black ${
                            view === 'grid'
                              ? 'aspect-[16/10] w-full'
                              : 'h-20 w-32 rounded-lg sm:h-24 sm:w-40'
                          }`}
                        >
                          {game.cloudinaryPublicId && !coverSrc ? (
                            <CldImage
                              src={game.cloudinaryPublicId}
                              alt={game.title}
                              fill
                              crop="fill"
                              sizes="(max-width: 768px) 100vw, 340px"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : coverSrc ? (
                            <Image
                              src={coverSrc}
                              alt={game.title}
                              fill
                              sizes="(max-width: 768px) 100vw, 340px"
                              className="object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <FaGamepad className="text-3xl text-white/20" />
                            </div>
                          )}

                          {game.featured && view === 'grid' && (
                            <span className="absolute left-2.5 top-2.5 rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                              Featured
                            </span>
                          )}
                        </div>

                        {/* Card Info Body */}
                        <div
                          className={
                            view === 'grid'
                              ? 'flex flex-1 flex-col justify-between p-4'
                              : 'flex min-w-0 flex-1 items-center justify-between gap-4'
                          }
                        >
                          <div className="min-w-0">
                            <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-red-400">
                              {game.title}
                            </h3>
                            <p className="mt-1 line-clamp-1 text-xs text-gray-400">{genreText}</p>
                            {view === 'list' && game.shortDescription && (
                              <p className="mt-1.5 hidden line-clamp-1 text-xs text-gray-500 sm:block">
                                {game.shortDescription}
                              </p>
                            )}
                          </div>

                          <div
                            className={`flex items-center justify-between text-xs ${
                              view === 'grid' ? 'mt-3 border-t border-white/5 pt-2.5' : 'shrink-0 gap-4'
                            }`}
                          >
                            <span className="text-gray-400">{year}</span>
                            {starScore ? (
                              <span className="inline-flex items-center gap-1 font-bold text-red-500">
                                <FiStar className="fill-red-500 text-red-500" size={12} />
                                {starScore}
                              </span>
                            ) : (
                              <span className="text-gray-500">Unrated</span>
                            )}
                          </div>
                        </div>
                      </Link>
                    )
                  })}
                </div>

                {/* Pagination Bar */}
                {totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => goToPage(Math.max(1, currentPage - 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141d] px-3.5 py-2 text-xs font-bold text-gray-300 transition hover:border-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <FiChevronLeft size={14} />
                      Prev
                    </button>

                    {paginationItems.map((item, idx) =>
                      item === 'ellipsis' ? (
                        <span
                          key={`ellipsis-${idx}`}
                          className="flex h-9 min-w-[28px] select-none items-center justify-center px-1 text-sm font-bold tracking-widest text-gray-500"
                        >
                          ...
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          onClick={() => goToPage(item)}
                          className={`h-9 min-w-[36px] rounded-lg border px-2.5 text-xs font-bold transition ${
                            currentPage === item
                              ? 'border-red-600 bg-red-600 text-white'
                              : 'border-white/10 bg-[#10141d] text-gray-300 hover:border-red-500/50 hover:text-white'
                          }`}
                        >
                          {item}
                        </button>
                      ),
                    )}

                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#10141d] px-3.5 py-2 text-xs font-bold text-gray-300 transition hover:border-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <FiChevronRight size={14} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-20 text-center">
                <FaGamepad className="mx-auto mb-3 text-4xl text-white/20" />
                <h3 className="text-xl font-black">No Matching Games Found</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Try clearing some filters or searching for a different keyword.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Advanced Filter Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="filter-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#131720] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 id="filter-modal-title" className="text-lg font-black uppercase">
                  Advanced Filters
                </h2>
                <p className="mt-1 text-xs text-gray-400">Refine your KPWiki game discovery</p>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <FiX size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Release Year
                </label>
                <input
                  type="number"
                  value={releaseYear}
                  onChange={(event) => {
                    setReleaseYear(event.target.value)
                    setPage(1)
                  }}
                  placeholder="e.g. 2023"
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-4 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Minimum IGDB Rating
                </label>
                <select
                  value={minRating}
                  onChange={(event) => {
                    setMinRating(event.target.value)
                    setPage(1)
                  }}
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-4 py-2.5 text-sm outline-none focus:border-red-500"
                >
                  <option value="">Any Rating</option>
                  <option value="7">7.0+ / 10</option>
                  <option value="8">8.0+ / 10</option>
                  <option value="8.5">8.5+ / 10</option>
                  <option value="9">9.0+ / 10</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Developer
                </label>
                <input
                  value={developer}
                  onChange={(event) => {
                    setDeveloper(event.target.value)
                    setPage(1)
                  }}
                  placeholder="e.g. Rockstar, FromSoftware, Naughty Dog..."
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-4 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-300">
                  Publisher
                </label>
                <input
                  value={publisher}
                  onChange={(event) => {
                    setPublisher(event.target.value)
                    setPage(1)
                  }}
                  placeholder="e.g. Sony, Bandai Namco, Bethesda..."
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-4 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#090c12] p-3.5 text-sm">
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(event) => {
                    setFeaturedOnly(event.target.checked)
                    setPage(1)
                  }}
                  className="accent-red-500"
                />
                Show Featured Games Only
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setReleaseYear('')
                  setMinRating('')
                  setDeveloper('')
                  setPublisher('')
                  setFeaturedOnly(false)
                  setPage(1)
                }}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-300 transition hover:bg-white/5"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex-1 rounded-lg bg-red-600 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-500"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
