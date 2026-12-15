import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import gamesCollage from '@/assets/games-college.png'
import {
  FiArrowRight,
  FiBookOpen,
  FiChevronRight,
  FiCompass,
  FiHelpCircle,
  FiHome,
  FiInfo,
  FiLayers,
  FiShield,
} from 'react-icons/fi'
import { FaGamepad } from 'react-icons/fa'

export const revalidate = 120

export const metadata: Metadata = {
  title: 'Sitemap — Complete Website Directory | KPWiki',
  description:
    'Explore the full structure of KPWiki. Quickly jump to All Games, Platforms, Gaming Guides, FAQs, About, Legal Policies, and individual Game Wiki pages.',
}

const sitemapTree = [
  {
    title: 'GAMES',
    icon: FaGamepad,
    href: '/games',
    links: [
      { label: 'All Games', href: '/games' },
      { label: 'Popular Games', href: '/games?category=popular' },
      { label: 'Top Rated Games', href: '/games?category=top-rated' },
      { label: 'Upcoming Games', href: '/games?category=upcoming' },
      { label: 'Gaming Platforms', href: '/platforms' },
      { label: 'PC (Windows) Games', href: '/games?platform=pc' },
      { label: 'PlayStation 5 Games', href: '/games?platform=ps5' },
      { label: 'Xbox Series X|S Games', href: '/games?platform=xbox-series' },
      { label: 'Nintendo Switch Games', href: '/games?platform=switch' },
    ],
  },
  {
    title: 'ABOUT',
    icon: FiInfo,
    href: '/about',
    links: [
      { label: 'About KPWiki', href: '/about' },
      { label: 'Our Mission', href: '/about#mission' },
      { label: 'Our Team', href: '/about#team' },
      { label: 'Contact Us', href: '/contact-us' },
      { label: 'Help Center', href: '/help-center' },
    ],
  },
  {
    title: 'FAQS',
    icon: FiHelpCircle,
    href: '/faqs',
    links: [
      { label: 'All FAQs', href: '/faqs' },
      { label: 'General Questions', href: '/faqs' },
      { label: 'Games & IGDB Data', href: '/faqs' },
      { label: 'Account & Contributions', href: '/faqs' },
      { label: 'Policies & Technical', href: '/faqs' },
    ],
  },
  {
    title: 'GUIDES',
    icon: FiBookOpen,
    href: '/guides',
    links: [
      { label: 'All Gaming Guides', href: '/guides' },
      { label: 'Walkthroughs', href: '/guides?category=Walkthroughs' },
      { label: 'Tips & Tricks', href: '/guides?category=Tips%20%26%20Tricks' },
      { label: 'Boss Guides', href: '/guides?category=Boss%20Guides' },
      { label: 'Beginner Guides', href: '/guides?category=Beginner%20Guides' },
      { label: 'Achievements & 100%', href: '/guides?category=Achievements' },
      { label: 'Secrets & Easter Eggs', href: '/guides?category=Secrets%20%26%20Easter%20Eggs' },
    ],
  },
  {
    title: 'LEGAL',
    icon: FiShield,
    href: '/privacy-policy',
    links: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'DMCA Policy', href: '/dmca-policy' },
      { label: 'HTML Sitemap', href: '/sitemap' },
      { label: 'XML Sitemap', href: '/sitemap.xml' },
    ],
  },
]

export default async function SitemapPage() {
  const payload = await getPayload({ config: configPromise })
  const { docs: games } = await payload.find({
    collection: 'games',
    limit: 200,
    sort: 'title',
    depth: 0,
    select: {
      title: true,
      slug: true,
    },
  })

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* ─── HERO BANNER ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10 py-14 sm:py-18">
        <Image
          src={gamesCollage}
          alt="KPWiki Sitemap"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <h1 className="text-3xl font-black uppercase tracking-wide text-white sm:text-5xl">
            SITEMAP
          </h1>
          <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">
            <Link href="/" className="text-gray-300 transition hover:text-white">
              Home
            </Link>
            <FiChevronRight size={14} className="text-gray-500" />
            <span className="text-red-500">Sitemap</span>
          </div>
        </div>
      </section>

      {/* ─── WEBSITE OVERVIEW TREE ──────────────────────────────────── */}
      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-500">
            <FiLayers size={15} /> WEBSITE OVERVIEW
          </div>
          <p className="mt-2 text-sm leading-6 text-gray-400">
            Explore the complete structure of KPWiki. Use this visual directory to jump directly to
            any section, guide category, legal policy, or game wiki page.
          </p>

          {/* Root Home Node */}
          <div className="mt-7 flex flex-col items-center">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-xl border border-red-500/50 bg-[#101520] px-7 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-lg transition hover:bg-red-600"
            >
              <FiHome className="text-red-500" size={17} />
              HOME
            </Link>
            <div className="hidden h-6 w-px border-l border-dashed border-white/25 lg:block" />
          </div>
        </div>

        {/* Connector Line on Desktop */}
        <div className="mx-auto hidden max-w-[1200px] border-t border-dashed border-white/20 lg:block" />

        {/* 5 Branch Columns */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-0 lg:grid-cols-5">
          {sitemapTree.map(({ title, icon: Icon, href, links }) => (
            <div key={title} className="flex flex-col items-stretch">
              <div className="mx-auto hidden h-5 w-px border-l border-dashed border-white/20 lg:block" />

              <Link
                href={href}
                className="flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-[#0d1118] px-4 py-3.5 text-sm font-black uppercase tracking-wider text-white transition hover:border-red-500/60 hover:text-red-400"
              >
                <Icon className="text-red-500" size={16} />
                {title}
              </Link>

              <div className="mt-3 space-y-2 border-l border-dashed border-white/15 pl-3">
                {links.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block rounded-lg border border-white/10 bg-[#0d1118]/80 px-3.5 py-2.5 text-xs font-semibold text-gray-300 transition hover:border-red-500/50 hover:bg-[#131926] hover:text-white"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* ─── ALL INDEXED GAME WIKI PAGES A–Z ─────────────────────── */}
        {games.length > 0 && (
          <div className="mt-16 rounded-2xl border border-white/10 bg-[#0d1118] p-6 sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2.5 text-base font-black uppercase tracking-wider text-white sm:text-lg">
                <span className="inline-block h-5 w-1 rounded-full bg-red-500" />
                <FaGamepad className="text-red-500" />
                Indexed Game Wiki Pages ({games.length})
              </h2>
              <Link
                href="/games"
                className="text-xs font-bold uppercase tracking-wider text-red-500 hover:text-red-400"
              >
                Browse with Filters →
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {games.map((g) => (
                <Link
                  key={g.id}
                  href={`/games/${g.slug}`}
                  className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3.5 py-2.5 text-xs font-medium text-gray-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-white"
                >
                  <span className="truncate">{g.title}</span>
                  <FiChevronRight size={13} className="shrink-0 text-gray-500" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Bottom CTA */}
        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-white/10 bg-[#0d1118] p-7 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-4">
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full border border-red-500/30 bg-red-500/10 text-red-500 sm:flex">
              <FiCompass size={22} />
            </div>
            <div>
              <h3 className="text-base font-black text-white sm:text-lg">
                Can&apos;t find what you&apos;re looking for?
              </h3>
              <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                Press Cmd/Ctrl + K to search instantly or reach out via our Contact Us page.
              </p>
            </div>
          </div>

          <Link
            href="/contact-us"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-red-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
          >
            CONTACT US <FiArrowRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  )
}
