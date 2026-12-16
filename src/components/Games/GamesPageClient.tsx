'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useMemo, useState, useTransition } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CldImage } from 'next-cloudinary'

import type { Game } from '@/payload-types'
import gamesCollage from '@/assets/games-college.png'
import { PageWheelPagination } from '@/components/Games/PageWheelPagination'

import {
  FiSearch,
  FiSliders,
  FiGrid,
  FiList,
  FiChevronDown,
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
  FiAlertTriangle,
  FiArrowUp,
} from 'react-icons/fi'
import { FaAndroid, FaApple, FaFire, FaGamepad, FaPlaystation, FaXbox } from 'react-icons/fa'
import { BsNintendoSwitch } from 'react-icons/bs'

type Props = {
  games: Game[]
  totalDocs: number
  totalPages: number
  currentPage: number
  featuredGame: Game | null
  error?: string | null
}

const PAGE_SIZE = 50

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
  { label: 'Action', icon: FiZap },
  { label: 'Adventure', icon: FiCompass },
  { label: 'RPG', icon: FiBookOpen },
  { label: 'Shooter', icon: FiTarget },
  { label: 'Racing', icon: FiActivity },
  { label: 'Strategy', icon: FiCpu },
  { label: 'Puzzle', icon: FiEye },
  { label: 'Sport', icon: FiAward },
]

function getPortraitCover(game: Game): string | null {
  if (game.posterImage && typeof game.posterImage === 'object' && game.posterImage.url) {
    return game.posterImage.url
  }
  if (game.posterUrl) return game.posterUrl
  if (game.coverUrl) return game.coverUrl
  if (game.bannerUrl) return game.bannerUrl
  if (game.screenshots?.[0]?.url) return game.screenshots[0].url
  return null
}

function getLandscapeCover(game: Game): string | null {
  if (game.bannerUrl) return game.bannerUrl
  if (game.screenshots?.[0]?.url) return game.screenshots[0].url
  if (game.coverUrl) return game.coverUrl
  return null
}

export default function GamesPageClient({
  games,
  totalDocs,
  totalPages,
  currentPage,
  featuredGame,
  error,
}: Props) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  // Read current active filters from URL searchParams
  const urlQ = searchParams.get('q') || ''
  const selectedCategory = searchParams.get('category') || 'all'
  const selectedPlatforms = useMemo(() => {
    const raw = searchParams.get('platform') || ''
    return raw ? raw.split(',').filter(Boolean) : []
  }, [searchParams])
  const selectedGenres = useMemo(() => {
    const raw = searchParams.get('genre') || ''
    return raw ? raw.split(',').filter(Boolean) : []
  }, [searchParams])
  const sort = searchParams.get('sort') || 'curated'
  const urlYear = searchParams.get('year') || ''
  const urlMinRating = searchParams.get('minRating') || ''
  const urlDeveloper = searchParams.get('developer') || ''
  const urlPublisher = searchParams.get('publisher') || ''
  const urlFeatured = searchParams.get('featured') === 'true'

  const [searchInput, setSearchInput] = useState(urlQ)
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [modalOpen, setModalOpen] = useState(false)
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false)
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 400)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Modal draft state
  const [releaseYear, setReleaseYear] = useState(urlYear)
  const [minRating, setMinRating] = useState(urlMinRating)
  const [developer, setDeveloper] = useState(urlDeveloper)
  const [publisher, setPublisher] = useState(urlPublisher)
  const [featuredOnly, setFeaturedOnly] = useState(urlFeatured)

  useEffect(() => {
    setSearchInput(urlQ)
  }, [urlQ])

  useEffect(() => {
    setReleaseYear(urlYear)
    setMinRating(urlMinRating)
    setDeveloper(urlDeveloper)
    setPublisher(urlPublisher)
    setFeaturedOnly(urlFeatured)
  }, [urlYear, urlMinRating, urlDeveloper, urlPublisher, urlFeatured])

  const updateParams = (
    updates: Record<string, string | null>,
    options: { resetPage?: boolean; scrollTop?: boolean } = { resetPage: true },
  ) => {
    const next = new URLSearchParams(searchParams.toString())

    for (const [key, val] of Object.entries(updates)) {
      if (!val) {
        next.delete(key)
      } else {
        next.set(key, val)
      }
    }

    if (options.resetPage !== false) {
      next.delete('page')
    }

    const qs = next.toString()
    startTransition(() => {
      router.push(qs ? `/games?${qs}` : '/games', { scroll: Boolean(options.scrollTop) })
    })
  }

  // Debounced search push (400ms)
  useEffect(() => {
    if (searchInput.trim() === urlQ.trim()) return
    const timer = setTimeout(() => {
      updateParams({ q: searchInput.trim() || null })
    }, 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  const toggleMultiParam = (key: 'platform' | 'genre', value: string, currentList: string[]) => {
    const exists = currentList.includes(value)
    const updated = exists
      ? currentList.filter((item) => item !== value)
      : [...currentList, value]
    updateParams({ [key]: updated.length > 0 ? updated.join(',') : null })
  }

  const goToPage = (nextPage: number) => {
    updateParams(
      { page: nextPage <= 1 ? null : String(nextPage) },
      { resetPage: false, scrollTop: true },
    )
  }

  const resetAll = () => {
    setSearchInput('')
    setReleaseYear('')
    setMinRating('')
    setDeveloper('')
    setPublisher('')
    setFeaturedOnly(false)
    startTransition(() => {
      router.push('/games', { scroll: true })
    })
  }

  const applyAdvancedFilters = () => {
    setModalOpen(false)
    updateParams({
      year: releaseYear.trim() || null,
      minRating: minRating || null,
      developer: developer.trim() || null,
      publisher: publisher.trim() || null,
      featured: featuredOnly ? 'true' : null,
    })
  }

  const activeAdvancedFilters = [
    urlYear,
    urlMinRating,
    urlDeveloper,
    urlPublisher,
    urlFeatured ? 'featured' : '',
  ].filter(Boolean).length

  const hasAnyFilter =
    Boolean(urlQ) ||
    selectedCategory !== 'all' ||
    selectedPlatforms.length > 0 ||
    selectedGenres.length > 0 ||
    activeAdvancedFilters > 0

  return (
    <main className="min-h-screen bg-[#07090e] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* ─── LEFT SIDEBAR (DESKTOP ONLY — MOBILE USES SLIDE-OVER DRAWER) ─── */}
          <aside className="hidden space-y-7 lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2">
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
                    onClick={() => updateParams({ category: slug === 'all' ? null : slug })}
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
                      onChange={() => toggleMultiParam('platform', value, selectedPlatforms)}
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
                      onChange={() => toggleMultiParam('genre', label, selectedGenres)}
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
          <section className="min-w-0">
            {/* Hero Banner */}
            <div className="relative mb-6 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-8 sm:px-8 sm:py-10">
              <Image
                src={gamesCollage}
                alt="All Games banner"
                fill
                priority
                loading="eager"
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
                  Browse or search over {totalDocs > 0 ? totalDocs.toLocaleString('en-US') : '50,000+'} games
                  across PC, PlayStation, Xbox, Nintendo Switch, and mobile.
                </p>
              </div>
            </div>

            {/* Search & Filter Controls Bar */}
            <div className="flex flex-col gap-3 xl:flex-row">
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  updateParams({ q: searchInput.trim() || null })
                }}
                className="relative flex-1"
              >
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search games by title..."
                  className="w-full rounded-xl border border-white/10 bg-[#10141d] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-red-500"
                />
              </form>

              <div className="flex flex-wrap items-center gap-2">
                {/* Mobile Slide-Over Filters Drawer Trigger */}
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#10141d] px-4 py-3 text-sm font-semibold text-gray-200 transition hover:border-red-500 lg:hidden"
                >
                  <FiSliders size={15} className="text-red-500" />
                  Filters
                  {(selectedPlatforms.length +
                    selectedGenres.length +
                    activeAdvancedFilters +
                    (selectedCategory !== 'all' ? 1 : 0)) >
                    0 && (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">
                      {selectedPlatforms.length +
                        selectedGenres.length +
                        activeAdvancedFilters +
                        (selectedCategory !== 'all' ? 1 : 0)}
                    </span>
                  )}
                </button>

                {/* Desktop Advanced Filters Modal Trigger */}
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#10141d] px-4 py-3 text-sm text-gray-200 transition hover:border-red-500 lg:flex"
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
                    onChange={(event) =>
                      updateParams({
                        sort: event.target.value === 'curated' ? null : event.target.value,
                      })
                    }
                    className="h-full appearance-none rounded-xl border border-white/10 bg-[#10141d] py-3 pl-4 pr-9 text-sm text-gray-200 outline-none focus:border-red-500"
                  >
                    <option value="curated">Sort: Popular (Curated)</option>
                    <option value="rating">Sort: Top Rated</option>
                    <option value="newest">Sort: Newest Release</option>
                    <option value="oldest">Sort: Classic First</option>
                    <option value="title">Sort: Name A–Z</option>
                    <option value="recent">Sort: Recently Added</option>
                  </select>
                </div>

                {hasAnyFilter && (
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
                  {totalDocs === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1}–
                  {Math.min(currentPage * PAGE_SIZE, totalDocs)}
                </span>{' '}
                of <span className="font-bold text-white">{totalDocs.toLocaleString('en-US')}</span> games
              </p>

              {isPending && (
                <span className="text-xs font-semibold text-red-400">Loading page...</span>
              )}
            </div>

            {/* Error State */}
            {error ? (
              <div className="rounded-2xl border border-red-500/30 bg-[#0d1118] px-6 py-16 text-center">
                <FiAlertTriangle className="mx-auto mb-3 text-4xl text-red-500" />
                <h3 className="text-xl font-black text-white">Failed to Load Games</h3>
                <p className="mt-2 text-sm text-gray-400">{error}</p>
                <button
                  type="button"
                  onClick={() => router.refresh()}
                  className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500"
                >
                  Retry
                </button>
              </div>
            ) : games.length > 0 ? (
              <>
                <div
                  className={`transition-opacity ${isPending ? 'opacity-60' : 'opacity-100'} ${
                    view === 'grid'
                      ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                      : 'grid grid-cols-1 gap-4 md:grid-cols-2'
                  }`}
                >
                  {games.map((game) => {
                    const coverSrc = getPortraitCover(game)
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
                        <div
                          className={`relative shrink-0 overflow-hidden bg-black ${
                            view === 'grid'
                              ? 'aspect-[3/4] w-full'
                              : 'h-24 w-[72px] rounded-lg sm:h-28 sm:w-[84px]'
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

                        <div
                          className={
                            view === 'grid'
                              ? 'flex flex-1 flex-col justify-between p-4'
                              : 'flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5'
                          }
                        >
                          <div className="min-w-0">
                            <h3 className="line-clamp-1 text-sm font-bold text-white transition group-hover:text-red-400">
                              {game.title}
                            </h3>
                            <p className="mt-1 line-clamp-1 text-xs text-gray-400">{genreText}</p>
                            {view === 'list' && game.shortDescription && (
                              <div className="hidden sm:block">
                                <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-gray-400">
                                  {game.shortDescription}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2.5 text-xs">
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

                {/* Scrollable iOS-style Page Wheel Pagination */}
                <PageWheelPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  disabled={isPending}
                  onPageChange={goToPage}
                />
              </>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-20 text-center">
                <FaGamepad className="mx-auto mb-3 text-4xl text-white/20" />
                <h3 className="text-xl font-black">No Matching Games Found</h3>
                <p className="mt-2 text-sm text-gray-400">
                  Try clearing some filters or searching for a different title.
                </p>
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-500"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Filter Games"
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-[#0d1118] text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider">
                <FiSliders className="text-red-500" size={16} />
                Filter Games
              </h3>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <FiX size={18} />
              </button>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
              {/* Categories */}
              <div>
                <p className="mb-2.5 text-xs font-black uppercase tracking-widest text-gray-300">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {categories.map(({ label, slug, icon: Icon }) => (
                    <button
                      key={slug}
                      type="button"
                      onClick={() => updateParams({ category: slug === 'all' ? null : slug })}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-left text-xs transition ${
                        selectedCategory === slug
                          ? 'border border-red-500/40 bg-red-500/15 font-bold text-red-400'
                          : 'border border-white/10 bg-white/[0.03] text-gray-300'
                      }`}
                    >
                      <Icon size={14} />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Platforms */}
              <div>
                <p className="mb-2.5 text-xs font-black uppercase tracking-widest text-gray-300">
                  Platforms
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {platformOptions.map(({ label, value, icon: Icon }) => (
                    <label
                      key={value}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-gray-300"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPlatforms.includes(value)}
                        onChange={() => toggleMultiParam('platform', value, selectedPlatforms)}
                        className="accent-red-500"
                      />
                      <Icon size={13} className="shrink-0 text-gray-400" />
                      <span className="truncate">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Genres */}
              <div>
                <p className="mb-2.5 text-xs font-black uppercase tracking-widest text-gray-300">
                  Genres
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {genreOptions.map(({ label, icon: Icon }) => (
                    <label
                      key={label}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-gray-300"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGenres.includes(label)}
                        onChange={() => toggleMultiParam('genre', label, selectedGenres)}
                        className="accent-red-500"
                      />
                      <Icon size={13} className="shrink-0 text-gray-400" />
                      <span className="truncate">{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Advanced Filters */}
              <div className="space-y-3 border-t border-white/10 pt-4">
                <p className="text-xs font-black uppercase tracking-widest text-gray-300">
                  More Filters
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    placeholder="Year (e.g. 2024)"
                    value={releaseYear}
                    onChange={(e) => setReleaseYear(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#090c12] px-3 py-2 text-xs text-white outline-none focus:border-red-500"
                  />
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="10"
                    placeholder="Min Rating (0-10)"
                    value={minRating}
                    onChange={(e) => setMinRating(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#090c12] px-3 py-2 text-xs text-white outline-none focus:border-red-500"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Developer..."
                  value={developer}
                  onChange={(e) => setDeveloper(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-3 py-2 text-xs text-white outline-none focus:border-red-500"
                />
                <input
                  type="text"
                  placeholder="Publisher..."
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-3 py-2 text-xs text-white outline-none focus:border-red-500"
                />
                <label className="flex cursor-pointer items-center gap-2.5 text-xs text-gray-300">
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={(e) => setFeaturedOnly(e.target.checked)}
                    className="accent-red-500"
                  />
                  Featured / Game of the Week only
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/10 px-5 py-4">
              <button
                type="button"
                onClick={() => {
                  resetAll()
                  setMobileFilterOpen(false)
                }}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-bold text-gray-300 hover:text-white"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  applyAdvancedFilters()
                  setMobileFilterOpen(false)
                }}
                className="flex-1 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-red-500"
              >
                Show Results
              </button>
            </div>
          </div>
        </div>
      )}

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
                  onChange={(event) => setReleaseYear(event.target.value)}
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
                  onChange={(event) => setMinRating(event.target.value)}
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
                  onChange={(event) => setDeveloper(event.target.value)}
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
                  onChange={(event) => setPublisher(event.target.value)}
                  placeholder="e.g. Sony, Bandai Namco, Bethesda..."
                  className="w-full rounded-lg border border-white/10 bg-[#090c12] px-4 py-2.5 text-sm outline-none focus:border-red-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#090c12] p-3.5 text-sm">
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(event) => setFeaturedOnly(event.target.checked)}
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
                }}
                className="flex-1 rounded-lg border border-white/10 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-300 transition hover:bg-white/5"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={applyAdvancedFilters}
                className="flex-1 rounded-lg bg-red-600 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-500"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Bottom-Center Click to Top Button */}
      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-2 rounded-full border border-red-500/40 bg-[#0d1118]/90 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white shadow-xl shadow-black/60 backdrop-blur-md transition hover:border-red-500 hover:bg-red-600"
        >
          <FiArrowUp size={14} className="text-red-500 group-hover:text-white" />
          Back to Top
        </button>
      )}
    </main>
  )
}
