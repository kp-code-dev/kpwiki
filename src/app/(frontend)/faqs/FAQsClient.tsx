'use client'

import React, { useMemo, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gamesCollage from '@/assets/games-college.png'
import {
  FiArrowRight,
  FiChevronRight,
  FiDatabase,
  FiHeadphones,
  FiMessageSquare,
  FiMinus,
  FiPlus,
  FiSearch,
  FiShield,
  FiUser,
} from 'react-icons/fi'
import { FaGamepad } from 'react-icons/fa'

type FAQCategory = 'all' | 'general' | 'games-data' | 'account' | 'policies' | 'technical'

type FAQItem = {
  id: string
  category: Exclude<FAQCategory, 'all'>
  question: string
  answer: string
}

const FAQ_CATEGORIES: {
  id: Exclude<FAQCategory, 'all'>
  label: string
  icon: React.ElementType
}[] = [
  { id: 'general', label: 'GENERAL', icon: FaGamepad },
  { id: 'games-data', label: 'GAMES & DATA', icon: FiDatabase },
  { id: 'account', label: 'ACCOUNT', icon: FiUser },
  { id: 'policies', label: 'POLICIES', icon: FiShield },
  { id: 'technical', label: 'TECHNICAL', icon: FiHeadphones },
]

const FAQ_ITEMS: FAQItem[] = [
  // GENERAL
  {
    id: 'what-is-kpwiki',
    category: 'general',
    question: 'What is KPWiki?',
    answer:
      'KPWiki is a comprehensive gaming database and encyclopedia created for gamers, by gamers. We collect, organize, and share accurate information, storylines, release dates, platforms, screenshots, and step-by-step guides for video games from around the world.',
  },
  {
    id: 'is-kpwiki-free',
    category: 'general',
    question: 'Is KPWiki completely free to use?',
    answer:
      'Yes! Browsing the entire KPWiki game catalog, reading game storylines, viewing HD screenshots, and following our gaming guides is 100% free with no paywalls or mandatory sign-ups.',
  },
  {
    id: 'how-to-contact',
    category: 'general',
    question: 'How can I contact the KPWiki team?',
    answer:
      'You can reach our editorial and technical support team anytime through our Contact Us page or by emailing support@kpwiki.com. We typically respond within 24–48 hours.',
  },
  {
    id: 'mobile-app',
    category: 'general',
    question: 'Do you have a mobile app?',
    answer:
      'KPWiki is built as a fast, fully responsive web application optimized for smartphones, tablets, and desktops. You can add KPWiki directly to your iOS or Android home screen for an app-like experience.',
  },

  // GAMES & DATA
  {
    id: 'data-accuracy',
    category: 'games-data',
    question: 'Is the information on KPWiki accurate and up to date?',
    answer:
      'Yes. KPWiki integrates directly with the official IGDB (Internet Game Database) API powered by Twitch, combined with editorial curation through our Payload CMS team to ensure release dates, developers, ratings, and storylines stay accurate.',
  },
  {
    id: 'update-frequency',
    category: 'games-data',
    question: 'How often is the game database updated?',
    answer:
      'Our database is updated daily as new titles are announced, ratings shift, and new DLCs or platform ports launch. Existing game pages also refresh automatically via live IGDB synchronization.',
  },
  {
    id: 'suggest-game',
    category: 'games-data',
    question: 'Can I suggest or request a game or guide to be added?',
    answer:
      'Absolutely! Head over to our Contact Us page and select "Request a Game / Guide" as your topic. Share the game title and any specific walkthrough you would like to see, and our editors will prioritize it.',
  },
  {
    id: 'rating-system',
    category: 'games-data',
    question: 'How are game ratings calculated on KPWiki?',
    answer:
      'Game ratings are sourced from IGDB’s aggregated total rating score (combining verified user ratings and critic scores), normalized to a clean 10-point scale on Game Details pages and a 5-star badge on quick browse cards.',
  },
  {
    id: 'platforms-supported',
    category: 'games-data',
    question: 'Which gaming platforms does KPWiki cover?',
    answer:
      'We cover PC (Windows), PlayStation 5, PlayStation 4, Xbox Series X|S, Xbox One, Nintendo Switch, Android, and iOS — with dedicated platform filtering on the All Games and Platforms pages.',
  },

  // ACCOUNT
  {
    id: 'need-account',
    category: 'account',
    question: 'Do I need an account to browse games or guides?',
    answer:
      'No account is required to search games, filter the catalog, view HD screenshots, or read full walkthrough guides. Everything on the public KPWiki site is open immediately.',
  },
  {
    id: 'newsletter-unsubscribe',
    category: 'account',
    question: 'How does the Stay Updated newsletter work?',
    answer:
      'Subscribing with your email in the footer gives you curated digests of major game releases and newly published KPWiki walkthroughs. You can opt out at any time in one click.',
  },
  {
    id: 'contributor-access',
    category: 'account',
    question: 'Can community writers contribute guides to KPWiki?',
    answer:
      'Yes! Experienced players and guide writers can apply to contribute walkthroughs or boss guides by contacting our editorial desk via the Contact Us page.',
  },

  // POLICIES
  {
    id: 'use-data-external',
    category: 'policies',
    question: 'Can I use content or data from KPWiki on my own website or video?',
    answer:
      'You are welcome to reference and link to KPWiki articles and guides with proper attribution. Game trademarks, cover art, and screenshots belong to their respective publishers and licensors. For API data usage, please refer to IGDB’s terms and our Terms of Service.',
  },
  {
    id: 'dmca-copyright',
    category: 'policies',
    question: 'How do copyright owners submit a DMCA notice?',
    answer:
      'KPWiki respects intellectual property rights and complies fully with the Digital Millennium Copyright Act (DMCA). Please review our dedicated DMCA Policy page for step-by-step takedown notice instructions.',
  },
  {
    id: 'privacy-data',
    category: 'policies',
    question: 'How does KPWiki handle my privacy and cookies?',
    answer:
      'We collect minimal analytics and theme preferences to keep the site fast and reliable, and we never sell personal data. Read our Privacy Policy for complete transparency.',
  },

  // TECHNICAL
  {
    id: 'report-error',
    category: 'technical',
    question: 'How can I report a broken image, wrong release date, or bug?',
    answer:
      'If you spot an outdated detail or technical issue on any page, send us the page URL through our Contact Us form under "Report an Issue / Correction" and we will fix it promptly.',
  },
  {
    id: 'keyboard-shortcuts',
    category: 'technical',
    question: 'Are there keyboard shortcuts for faster searching?',
    answer:
      'Yes! Press Cmd + K (on macOS) or Ctrl + K (on Windows/Linux) from anywhere on KPWiki to instantly open the global search modal, and press Esc to close modals or screenshot viewers.',
  },
  {
    id: 'slow-images',
    category: 'technical',
    question: 'Why are high-resolution screenshots optimized automatically?',
    answer:
      'KPWiki uses Next.js image optimization alongside IGDB and Cloudinary CDNs so 1080p banners and gallery screenshots load crisply without slowing down mobile connections.',
  },
]

const quickLinks = [
  { label: 'About KPWiki', href: '/about' },
  { label: 'Gaming Guides', href: '/guides' },
  { label: 'Privacy Policy', href: '/privacy-policy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'DMCA Policy', href: '/dmca-policy' },
  { label: 'Contact Us', href: '/contact-us' },
]

export function FAQsClient() {
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<FAQCategory>('all')
  const [openId, setOpenId] = useState<string>('what-is-kpwiki')

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const cat of FAQ_CATEGORIES) {
      counts[cat.id] = FAQ_ITEMS.filter((item) => item.category === cat.id).length
    }
    return counts
  }, [])

  const filteredFaqs = useMemo(() => {
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory = activeCategory === 'all' || item.category === activeCategory
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q)
      return matchesCategory && matchesSearch
    })
  }, [activeCategory, search])

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* ─── HERO BANNER ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-20">
        <Image
          src={gamesCollage}
          alt="KPWiki FAQs background"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            FREQUENTLY ASKED QUESTIONS
          </p>
          <h1 className="text-3xl font-black uppercase leading-tight tracking-tight sm:text-5xl">
            <span className="block text-white">GOT QUESTIONS?</span>
            <span className="block text-red-500">WE HAVE ANSWERS!</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-6 text-gray-300 sm:text-base">
            Find answers to the most common questions about KPWiki, our IGDB-powered game database,
            guides, and policies.
          </p>

          {/* Search Bar */}
          <div className="relative mx-auto mt-7 max-w-xl">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. IGDB ratings, request a game, DMCA)..."
              className="w-full rounded-xl border border-white/15 bg-[#0e121a]/90 py-3.5 pl-12 pr-4 text-sm text-white outline-none backdrop-blur-md transition placeholder:text-gray-500 focus:border-red-500"
            />
          </div>
        </div>
      </section>

      {/* ─── BROWSE FAQ CATEGORIES ──────────────────────────────────── */}
      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="mx-auto text-sm font-black uppercase tracking-widest text-white sm:text-base">
            BROWSE FAQ CATEGORIES
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {FAQ_CATEGORIES.map(({ id, label, icon: Icon }) => {
            const isActive = activeCategory === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveCategory(isActive ? 'all' : id)}
                className={`flex flex-col items-center justify-center rounded-2xl border p-5 text-center transition ${
                  isActive
                    ? 'border-red-500 bg-red-500/15 shadow-lg shadow-red-950/30'
                    : 'border-white/10 bg-[#0d1118] hover:border-red-500/50 hover:bg-[#121722]'
                }`}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Icon size={24} />
                </div>
                <span className="text-xs font-black uppercase tracking-wider text-white sm:text-sm">
                  {label}
                </span>
                <span className="mt-1 text-xs text-gray-400">
                  {categoryCounts[id]} Questions
                </span>
              </button>
            )
          })}
        </div>

        {activeCategory !== 'all' && (
          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => setActiveCategory('all')}
              className="text-xs font-bold text-red-500 hover:underline"
            >
              Showing {activeCategory.replace('-', ' ').toUpperCase()} — Click to view all{' '}
              {FAQ_ITEMS.length} questions
            </button>
          </div>
        )}
      </section>

      {/* ─── ACCORDION + SIDEBAR ────────────────────────────────────── */}
      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
            <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
            FREQUENTLY ASKED QUESTIONS
          </h2>
          <span className="text-xs font-semibold text-gray-400">
            {filteredFaqs.length} {filteredFaqs.length === 1 ? 'result' : 'results'}
          </span>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* Accordion List */}
          <div className="space-y-3">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => {
                const isOpen = openId === faq.id
                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-xl border transition ${
                      isOpen
                        ? 'border-red-500/45 bg-[#101520]'
                        : 'border-white/10 bg-[#0d1118] hover:border-white/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${
                            isOpen
                              ? 'border-red-500 bg-red-500/20 text-red-400'
                              : 'border-white/15 text-red-500'
                          }`}
                        >
                          {isOpen ? <FiMinus size={13} /> : <FiPlus size={13} />}
                        </span>
                        <span className="text-sm font-bold text-white sm:text-base">
                          {faq.question}
                        </span>
                      </div>
                      <span className="shrink-0 text-red-500">
                        {isOpen ? <FiMinus size={16} /> : <FiPlus size={16} />}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="border-t border-white/10 px-5 pb-5 pt-4 text-sm leading-7 text-gray-300 sm:px-6 sm:pl-15">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                )
              })
            ) : (
              <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-12 text-center">
                <p className="text-base font-bold text-white">No matching questions found</p>
                <p className="mt-1.5 text-sm text-gray-400">
                  Try searching with a different keyword or reset the category filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setActiveCategory('all')
                  }}
                  className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-red-500"
                >
                  Reset Search
                </button>
              </div>
            )}
          </div>

          {/* Right Sidebar: Still Have Questions + Quick Links */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6 text-center">
              <div className="mx-auto mb-4 flex h-13 w-13 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500">
                <FiMessageSquare size={24} />
              </div>
              <h3 className="text-base font-black uppercase tracking-wide text-white">
                STILL HAVE QUESTIONS?
              </h3>
              <p className="mt-2 text-xs leading-6 text-gray-400 sm:text-sm">
                Can&apos;t find the answer you&apos;re looking for? Our support and editorial team
                is here to help you.
              </p>
              <Link
                href="/contact-us"
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
              >
                CONTACT US <FiArrowRight size={14} />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-6">
              <h3 className="mb-4 text-xs font-black uppercase tracking-widest text-white">
                QUICK LINKS
              </h3>
              <nav className="divide-y divide-white/10">
                {quickLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center justify-between py-3 text-sm text-gray-300 transition first:pt-0 last:pb-0 hover:text-red-400"
                  >
                    <span>{item.label}</span>
                    <FiChevronRight
                      size={15}
                      className="text-gray-500 transition group-hover:translate-x-0.5 group-hover:text-red-500"
                    />
                  </Link>
                ))}
              </nav>
            </div>
          </aside>
        </div>
      </section>
    </main>
  )
}
