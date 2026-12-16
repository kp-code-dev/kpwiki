import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import gamesCollage from '@/assets/games-college.png'
import {
  FiArrowRight,
  FiAward,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiCode,
  FiCompass,
  FiDatabase,
  FiEdit3,
  FiLayers,
  FiShield,
  FiSmartphone,
  FiUsers,
  FiZap,
} from 'react-icons/fi'
import { FaGamepad } from 'react-icons/fa'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const revalidate = 120

export const metadata: Metadata = buildPageMetadata({
  title: 'About KPWiki — Our Mission, Team & Gaming Encyclopedia',
  description:
    'Learn about KPWiki — your ultimate gaming database created for gamers, by gamers. Explore our mission, live database stats, and editorial team.',
  path: '/about',
})

const missionCards = [
  {
    icon: FiShield,
    title: 'ACCURATE INFO',
    description:
      'We provide accurate, verified, and well-researched information about video games across generations.',
  },
  {
    icon: FiDatabase,
    title: 'COMPREHENSIVE',
    description:
      'From storylines and release dates to platforms, franchises, genres, and HD screenshots — all in one place.',
  },
  {
    icon: FiZap,
    title: 'UP TO DATE',
    description:
      'Connected directly with IGDB and curated daily so our database stays fresh with the latest game updates.',
  },
  {
    icon: FiUsers,
    title: 'FOR GAMERS',
    description:
      'Built with passion for the global gaming community — fast, ad-clutter-free, and easy to explore on any device.',
  },
]

const whyKpWikiPoints = [
  {
    title: 'Detailed game information',
    description:
      'Storylines, overview summaries, developer & publisher credits, franchise history, and full HD screenshot galleries.',
  },
  {
    title: 'Multiple filters & advanced search',
    description:
      'Instantly filter games by platform, genre, release year, developer, publisher, or minimum IGDB rating.',
  },
  {
    title: 'Clean & user-friendly design',
    description:
      'Crafted with a dark cinema-grade UI for a smooth, distraction-free browsing experience across desktop and mobile.',
  },
  {
    title: 'Step-by-step gaming guides & community driven',
    description:
      'Master tough bosses, 100% completion checklists, and beginner builds — shaped by feedback from players.',
  },
]

const teamMembers = [
  {
    name: 'Kalpesh Mevada',
    role: 'Founder & Lead Full-Stack Architect',
    icon: FiCode,
    bio: 'Designed and engineered the KPWiki platform, Next.js + Payload CMS architecture, and real-time IGDB data pipeline.',
  },
  {
    name: 'KPWiki Editorial Desk',
    role: 'Game Lore & Database Curators',
    icon: FiEdit3,
    bio: 'Curates storylines, verifies franchise timelines, and maintains accurate platform & release metadata.',
  },
  {
    name: 'Strategy & Walkthrough Team',
    role: 'Guides & Boss Mechanics Specialists',
    icon: FiCompass,
    bio: 'Crafts beginner-friendly starter guides, optimal RPG builds, and 100% completion checklists.',
  },
  {
    name: 'Community Contributors',
    role: 'Global Gamer Network',
    icon: FiAward,
    bio: 'Helps spot missing releases, suggests new walkthrough topics, and keeps KPWiki accurate every day.',
  },
]

export default async function AboutPage() {
  const payload = await getPayload({ config: configPromise })

  const { docs: sampleGames, totalDocs: gamesCount } = await payload.find({
    collection: 'games',
    limit: 6,
    sort: '-rating',
    depth: 0,
    select: {
      bannerUrl: true,
      screenshots: true,
    },
  })

  const showcaseImage =
    sampleGames.find((g) => g.bannerUrl)?.bannerUrl ||
    sampleGames[0]?.screenshots?.[0]?.url ||
    null

  const stats = [
    {
      icon: FaGamepad,
      value: Math.max(gamesCount, 50).toLocaleString('en-US'),
      label: 'CURATED GAMES',
    },
    { icon: FiSmartphone, value: '8+', label: 'MAJOR PLATFORMS' },
    { icon: FiBookOpen, value: '25+', label: 'PRO GUIDES & FAQS' },
    { icon: FiCalendar, value: 'DAILY', label: 'DATABASE UPDATES' },
  ]

  return (
    <main className="min-h-screen bg-[#07090e] text-white">
      {/* ─── 1. HERO SECTION ─────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10">
        <Image
          src={gamesCollage}
          alt="KPWiki game collage background"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e] via-[#07090e]/85 to-[#07090e]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-transparent to-black/40" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 py-20 md:px-10 md:py-28">
          <div className="max-w-xl">
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
              ABOUT KPWIKI
            </p>

            <h1 className="text-4xl font-black uppercase leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              <span className="block text-white">YOUR ULTIMATE</span>
              <span className="block text-red-500">GAME DATABASE</span>
            </h1>

            <p className="mt-5 text-sm leading-7 text-gray-300 sm:text-base">
              KPWiki is a comprehensive gaming encyclopedia created for gamers, by gamers. We
              collect, organize, and share the most accurate information, storylines, and guides
              for video games from around the world.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/games"
                className="inline-flex items-center gap-2.5 rounded-md border border-red-500 bg-red-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500 sm:text-sm"
              >
                EXPLORE GAMES <FiArrowRight size={15} />
              </Link>
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/5 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-gray-200 transition hover:border-red-500/60 hover:bg-red-500/10 hover:text-white sm:text-sm"
              >
                CONTACT US
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 2. OUR MISSION + STATS STRIP ────────────────────────────── */}
      <section id="mission" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2 className="text-2xl font-black uppercase tracking-wide text-white sm:text-3xl">
            OUR MISSION
          </h2>
          <div className="mx-auto mb-4 mt-2.5 h-[3px] w-14 rounded-full bg-red-500" />
          <p className="text-sm leading-7 text-gray-400 sm:text-base">
            To build the most reliable, up-to-date, and easy-to-use gaming encyclopedia that helps
            players discover, learn, and relive their favorite games.
          </p>
        </div>

        {/* 4 Mission Pillar Cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {missionCards.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex flex-row items-start gap-4 rounded-2xl border border-white/10 bg-[#0d1118] p-6 text-left transition hover:border-red-500/50 lg:flex-col lg:items-center lg:p-7 lg:text-center"
            >
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-500">
                <Icon size={24} />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-white sm:text-base">
                  {title}
                </h3>
                <p className="mt-2 text-xs leading-6 text-gray-400 sm:text-sm">{description}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Stats Strip */}
        <div className="mt-6 rounded-2xl border border-white/10 bg-[#0d1118] px-6 py-7 sm:px-10">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {stats.map(({ icon: Icon, value, label }) => (
              <div
                key={label}
                className="flex items-center justify-start gap-4 md:justify-center"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
                  <Icon size={24} />
                </div>
                <div>
                  <p className="text-2xl font-black leading-none text-white sm:text-3xl">{value}</p>
                  <p className="mt-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    {label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── 3. WHY KPWIKI SECTION ───────────────────────────────────── */}
      <section className="border-t border-white/10 bg-[#090c13] py-16 md:py-20">
        <div className="mx-auto max-w-[1440px] px-6 md:px-10">
          <div className="mb-12 text-center">
            <h2 className="text-2xl font-black uppercase tracking-wide text-white sm:text-3xl">
              WHY KPWIKI?
            </h2>
            <div className="mx-auto mt-2.5 h-[3px] w-14 rounded-full bg-red-500" />
          </div>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
            {/* Left Checklist */}
            <ul className="space-y-6">
              {whyKpWikiPoints.map((point) => (
                <li
                  key={point.title}
                  className="flex items-start gap-4 rounded-xl border border-white/10 bg-[#0d1118] p-5 transition hover:border-red-500/40"
                >
                  <FiCheckCircle className="mt-0.5 h-6 w-6 shrink-0 text-red-500" />
                  <div>
                    <h3 className="text-base font-bold text-white">{point.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-gray-400">{point.description}</p>
                  </div>
                </li>
              ))}
            </ul>

            {/* Right Visual Showcase */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] shadow-2xl">
              <div className="relative aspect-[16/10] w-full">
                {showcaseImage ? (
                  <Image
                    src={showcaseImage}
                    alt="KPWiki gaming showcase"
                    fill
                    sizes="(max-width: 1024px) 100vw, 640px"
                    className="object-cover"
                  />
                ) : (
                  <Image
                    src={gamesCollage}
                    alt="KPWiki gaming collage"
                    fill
                    sizes="(max-width: 1024px) 100vw, 640px"
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-black/30 to-transparent" />

                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    <FiLayers size={12} /> Powered by IGDB + Payload CMS
                  </span>
                  <h3 className="mt-3 text-xl font-black text-white sm:text-2xl">
                    Built for Speed, Depth &amp; Discovery
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-gray-300 sm:text-sm">
                    Every game entry combines verified release metadata, HD 1080p artwork, and
                    curated recommendations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 4. TEAM SECTION (#team) ─────────────────────────────────── */}
      <section id="team" className="mx-auto max-w-[1440px] scroll-mt-24 px-6 py-16 md:px-10 md:py-20">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-red-500">
            BEHIND THE ENCYCLOPEDIA
          </p>
          <h2 className="text-2xl font-black uppercase tracking-wide text-white sm:text-3xl">
            OUR TEAM
          </h2>
          <div className="mx-auto mb-4 mt-2.5 h-[3px] w-14 rounded-full bg-red-500" />
          <p className="text-sm leading-7 text-gray-400 sm:text-base">
            Developers, editors, and lifelong players dedicated to organizing gaming history.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {teamMembers.map(({ name, role, icon: Icon, bio }) => (
            <div
              key={name}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1118] p-6 transition hover:border-red-500/50"
            >
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/30 bg-red-500/10 text-red-500">
                  <Icon size={22} />
                </div>
                <h3 className="text-base font-bold text-white">{name}</h3>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-red-400">
                  {role}
                </p>
                <p className="mt-3 text-xs leading-6 text-gray-400 sm:text-sm">{bio}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Call to Action */}
        <div className="mt-14 flex flex-col items-center justify-between gap-6 rounded-2xl border border-red-500/30 bg-gradient-to-r from-red-950/35 via-[#0d1118] to-[#0d1118] p-8 text-center md:flex-row md:text-left">
          <div>
            <h3 className="text-xl font-black uppercase text-white sm:text-2xl">
              Want to Suggest a Game or Contribute a Guide?
            </h3>
            <p className="mt-1.5 text-sm text-gray-300">
              Reach out to the KPWiki team — we review community suggestions every day.
            </p>
          </div>
          <Link
            href="/contact-us"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-red-600 px-6 py-3.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
          >
            GET IN TOUCH <FiArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  )
}
