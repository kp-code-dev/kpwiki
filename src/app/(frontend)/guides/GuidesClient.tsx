'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import gamesCollage from '@/assets/games-college.png'
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiCompass,
  FiCpu,
  FiEye,
  FiLayers,
  FiSearch,
  FiShield,
  FiTarget,
  FiUser,
  FiX,
  FiZap,
} from 'react-icons/fi'
import { FaGamepad } from 'react-icons/fa'

export type GuideArticle = {
  slug: string
  title: string
  gameTitle: string
  gameSlug?: string
  category:
    | 'Getting Started'
    | 'Walkthroughs'
    | 'Tips & Tricks'
    | 'Boss Guides'
    | 'Beginner Guides'
    | 'Advanced Guides'
    | 'Achievements'
    | 'Secrets & Easter Eggs'
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  readTime: string
  featured?: boolean
  summary: string
  bannerUrl?: string | null
  steps: {
    heading: string
    body: string
  }[]
  proTips: string[]
}

const GUIDE_CATEGORIES = [
  { label: 'All Guides', icon: FiLayers },
  { label: 'Getting Started', icon: FiCompass },
  { label: 'Walkthroughs', icon: FiBookOpen },
  { label: 'Tips & Tricks', icon: FiZap },
  { label: 'Boss Guides', icon: FiTarget },
  { label: 'Beginner Guides', icon: FiUser },
  { label: 'Advanced Guides', icon: FiCpu },
  { label: 'Achievements', icon: FiAward },
  { label: 'Secrets & Easter Eggs', icon: FiEye },
] as const

export function GuidesClient({ guides }: { guides: GuideArticle[] }) {
  const searchParams = useSearchParams()

  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All Guides')
  const [activeGuide, setActiveGuide] = useState<GuideArticle | null>(null)

  useEffect(() => {
    const guideParam = searchParams.get('guide')
    const catParam = searchParams.get('category')

    if (catParam) {
      const matchedCat = GUIDE_CATEGORIES.find(
        (c) => c.label.toLowerCase() === catParam.toLowerCase(),
      )
      if (matchedCat) setSelectedCategory(matchedCat.label)
    }

    if (guideParam) {
      const found = guides.find((g) => g.slug === guideParam)
      if (found) setActiveGuide(found)
    }
  }, [searchParams, guides])

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { 'All Guides': guides.length }
    for (const cat of GUIDE_CATEGORIES) {
      if (cat.label !== 'All Guides') {
        map[cat.label] = guides.filter((g) => g.category === cat.label).length
      }
    }
    return map
  }, [guides])

  const filteredGuides = useMemo(() => {
    return guides.filter((g) => {
      const matchesCat = selectedCategory === 'All Guides' || g.category === selectedCategory
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.gameTitle.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      return matchesCat && matchesSearch
    })
  }, [guides, selectedCategory, search])

  const featuredGuides = useMemo(
    () => filteredGuides.filter((g) => g.featured).slice(0, 4),
    [filteredGuides],
  )

  const latestGuides = useMemo(
    () =>
      selectedCategory === 'All Guides' && !search.trim()
        ? filteredGuides.filter((g) => !g.featured)
        : filteredGuides,
    [filteredGuides, selectedCategory, search],
  )

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* ─── HERO BANNER ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-20">
        <Image
          src={gamesCollage}
          alt="KPWiki gaming guides"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            GAME GUIDES &amp; WALKTHROUGHS
          </p>
          <h1 className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl">
            <span className="block text-white">MASTER EVERY GAME</span>
            <span className="block text-red-500">STEP BY STEP</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-6 text-gray-300 sm:text-base">
            In-depth guides, 100% completion checklists, boss strategies, builds, and pro tips to
            dominate your favorite games.
          </p>

          {/* Search Guides Input */}
          <div className="relative mx-auto mt-7 max-w-xl">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides by game, boss, build, or walkthrough..."
              className="w-full rounded-xl border border-white/15 bg-[#0e121a]/90 py-3.5 pl-12 pr-4 text-sm text-white outline-none backdrop-blur-md transition placeholder:text-gray-500 focus:border-red-500"
            />
          </div>
        </div>
      </section>

      {/* ─── MAIN LAYOUT: SIDEBAR CATEGORIES + GUIDES CONTENT ───────── */}
      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 items-start gap-8 px-6 md:px-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Left Sidebar */}
        <aside className="order-2 space-y-6 lg:order-1">
          <section className="rounded-2xl border border-white/10 bg-[#0d1118] p-5">
            <h2 className="mb-4 text-xs font-black uppercase tracking-widest text-white">
              BROWSE GUIDE CATEGORIES
            </h2>

            <div className="space-y-1.5">
              {GUIDE_CATEGORIES.map(({ label, icon: Icon }) => {
                const isActive = selectedCategory === label
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSelectedCategory(label)}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs transition sm:text-sm ${
                      isActive
                        ? 'border border-red-500/35 bg-red-500/15 font-bold text-red-400'
                        : 'text-gray-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        size={16}
                        className={isActive ? 'text-red-500' : 'text-red-500/75'}
                      />
                      {label}
                    </span>
                    <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] text-gray-400">
                      {categoryCounts[label] ?? 0}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Can't Find a Guide CTA Card */}
          <section className="rounded-2xl border border-red-500/30 bg-gradient-to-br from-red-950/35 to-[#0d1118] p-5">
            <h3 className="text-sm font-black uppercase tracking-wide text-white">
              CAN&apos;T FIND A GUIDE?
            </h3>
            <p className="mt-1.5 text-xs leading-5 text-gray-300">
              Request a walkthrough, boss strategy, or 100% trophy guide for any game in our
              database.
            </p>
            <Link
              href="/contact-us?topic=guide-request"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
            >
              REQUEST GUIDE <FiArrowRight size={13} />
            </Link>
          </section>
        </aside>

        {/* Right Main Content */}
        <div className="order-1 space-y-10 lg:order-2">
          {/* FEATURED GUIDES */}
          {featuredGuides.length > 0 && (
            <section>
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                  <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                  FEATURED GUIDES
                </h2>
                <span className="text-xs text-gray-400">Click any guide to read step-by-step</span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {featuredGuides.map((guide) => (
                  <button
                    key={guide.slug}
                    type="button"
                    onClick={() => setActiveGuide(guide)}
                    className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] text-left transition hover:border-red-500/60 hover:bg-[#121824]"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                        {guide.bannerUrl ? (
                          <Image
                            src={guide.bannerUrl}
                            alt={guide.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 320px"
                            className="object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center">
                            <FaGamepad className="text-3xl text-white/20" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute left-3 top-3 rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                          FEATURED
                        </span>
                      </div>

                      <div className="p-4">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-red-400">
                          {guide.category}
                        </span>
                        <h3 className="mt-1 line-clamp-2 text-sm font-bold text-white transition group-hover:text-red-400">
                          {guide.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-400">
                          {guide.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-[11px] text-gray-400">
                      <span className="inline-flex items-center gap-1">
                        <FiShield className="text-red-500" size={12} />
                        {guide.difficulty}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiClock size={12} />
                        {guide.readTime}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* LATEST / ALL GUIDES */}
          <section>
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                {selectedCategory === 'All Guides' ? 'LATEST GUIDES' : selectedCategory.toUpperCase()}
              </h2>
              <span className="text-xs font-semibold text-gray-400">
                {latestGuides.length} {latestGuides.length === 1 ? 'Guide' : 'Guides'}
              </span>
            </div>

            {latestGuides.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {latestGuides.map((guide) => (
                  <button
                    key={guide.slug}
                    type="button"
                    onClick={() => setActiveGuide(guide)}
                    className="group flex items-stretch gap-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] p-3.5 text-left transition hover:border-red-500/60 hover:bg-[#121824]"
                  >
                    <div className="relative w-28 shrink-0 overflow-hidden rounded-xl bg-black sm:w-36">
                      {guide.bannerUrl ? (
                        <Image
                          src={guide.bannerUrl}
                          alt={guide.title}
                          fill
                          sizes="160px"
                          className="object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full min-h-[92px] items-center justify-center">
                          <FaGamepad className="text-2xl text-white/20" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-red-400">
                          {guide.gameTitle}
                        </span>
                        <h3 className="mt-0.5 line-clamp-1 text-sm font-bold text-white transition group-hover:text-red-400 sm:text-base">
                          {guide.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-400">
                          {guide.summary}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[11px] text-gray-400">
                        <span className="rounded bg-white/5 px-2 py-0.5 font-semibold text-gray-300">
                          {guide.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <FiClock size={12} />
                          {guide.readTime}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-12 text-center">
                <p className="text-base font-bold text-white">No guides matched your search</p>
                <p className="mt-1.5 text-sm text-gray-400">
                  Try choosing another guide category or clearing the search bar.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setSelectedCategory('All Guides')
                  }}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-red-500"
                >
                  Show All Guides
                </button>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ─── FULL GUIDE READER MODAL ────────────────────────────────── */}
      {activeGuide && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveGuide(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0d1118] shadow-2xl"
          >
            {/* Header Banner */}
            <div className="relative h-56 w-full overflow-hidden border-b border-white/10 bg-black sm:h-64">
              {activeGuide.bannerUrl ? (
                <Image
                  src={activeGuide.bannerUrl}
                  alt={activeGuide.title}
                  fill
                  sizes="800px"
                  className="object-cover opacity-75"
                />
              ) : (
                <Image
                  src={gamesCollage}
                  alt={activeGuide.title}
                  fill
                  sizes="800px"
                  className="object-cover opacity-50"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0d1118] via-[#0d1118]/60 to-black/30" />

              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide"
                className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/65 p-2 text-white transition hover:bg-red-600"
              >
                <FiX size={20} />
              </button>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-red-600 px-2.5 py-0.5 font-extrabold uppercase tracking-wider text-white">
                    {activeGuide.category}
                  </span>
                  <span className="rounded bg-black/70 px-2.5 py-0.5 font-semibold text-gray-200">
                    {activeGuide.difficulty}
                  </span>
                  <span className="rounded bg-black/70 px-2.5 py-0.5 text-gray-300">
                    {activeGuide.readTime}
                  </span>
                </div>
                <h2 className="mt-2.5 text-2xl font-black text-white sm:text-3xl">
                  {activeGuide.title}
                </h2>
              </div>
            </div>

            {/* Body */}
            <div className="space-y-6 p-6 sm:p-8">
              <p className="text-sm leading-7 text-gray-300 sm:text-base">{activeGuide.summary}</p>

              <div className="space-y-4">
                {activeGuide.steps.map((step, idx) => (
                  <div
                    key={step.heading}
                    className="rounded-xl border border-white/10 bg-[#121722] p-5"
                  >
                    <h3 className="flex items-center gap-2.5 text-sm font-black uppercase tracking-wide text-white sm:text-base">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-black text-white">
                        {idx + 1}
                      </span>
                      {step.heading}
                    </h3>
                    <p className="mt-2.5 text-sm leading-7 text-gray-300">{step.body}</p>
                  </div>
                ))}
              </div>

              {activeGuide.proTips.length > 0 && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
                  <h3 className="mb-3 text-xs font-black uppercase tracking-widest text-red-400">
                    KPWiki Pro Tips
                  </h3>
                  <ul className="space-y-2 text-sm text-gray-200">
                    {activeGuide.proTips.map((tip) => (
                      <li key={tip} className="flex items-start gap-2.5">
                        <FiCheckCircle className="mt-1 shrink-0 text-red-500" size={15} />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                {activeGuide.gameSlug ? (
                  <Link
                    href={`/games/${activeGuide.gameSlug}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
                  >
                    View {activeGuide.gameTitle} Wiki Page <FiArrowRight size={14} />
                  </Link>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => setActiveGuide(null)}
                  className="rounded-lg border border-white/15 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-300 transition hover:bg-white/5 hover:text-white"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
