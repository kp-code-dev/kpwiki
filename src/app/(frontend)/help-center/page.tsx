import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import gamesCollage from '@/assets/games-college.png'
import {
  FiArrowRight,
  FiBookOpen,
  FiCompass,
  FiDatabase,
  FiFileText,
  FiHelpCircle,
  FiLayers,
  FiMessageSquare,
  FiSearch,
  FiShield,
} from 'react-icons/fi'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'Help Center — Support, Navigation & Wiki Tips | KPWiki',
  description:
    'Welcome to the KPWiki Help Center. Learn how to search games, filter platforms, read walkthrough guides, and contact our support team.',
  path: '/help-center',
})

const helpTopics = [
  {
    icon: FiSearch,
    title: 'Searching & Filtering Games',
    description:
      'Use Cmd/Ctrl + K anywhere on KPWiki or open All Games to filter by Platform, Genre, Release Year, Developer, Publisher, and IGDB Rating.',
    linkLabel: 'Open All Games',
    href: '/games',
  },
  {
    icon: FiBookOpen,
    title: 'Game Guides & Walkthroughs',
    description:
      'Browse Beginner Guides, 100% Completion Checklists, Boss Strategies, and Pro Tips organized by difficulty and estimated read time.',
    linkLabel: 'Explore Guides',
    href: '/guides',
  },
  {
    icon: FiHelpCircle,
    title: 'Frequently Asked Questions',
    description:
      'Get instant answers on how KPWiki sources IGDB ratings, how often game entries update, and how to suggest new releases.',
    linkLabel: 'Read FAQs',
    href: '/faqs',
  },
  {
    icon: FiDatabase,
    title: 'Understanding Game Details & Ratings',
    description:
      'Every Game Details page combines HD 1080p banner covers, storylines, screenshot lightboxes, franchise tags, and IGDB 10-point scores.',
    linkLabel: 'Browse Platforms',
    href: '/platforms',
  },
  {
    icon: FiShield,
    title: 'Privacy, Terms & DMCA Policies',
    description:
      'Review our transparent data practices, community usage guidelines, intellectual property protections, and DMCA notice procedures.',
    linkLabel: 'Privacy Policy',
    href: '/privacy-policy',
  },
  {
    icon: FiLayers,
    title: 'Full Website Sitemap',
    description:
      'Need a bird’s-eye view of every section on KPWiki? Visit our interactive Sitemap to jump straight to any category or legal page.',
    linkLabel: 'View Sitemap',
    href: '/sitemap',
  },
]

export default function HelpCenterPage() {
  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-20">
        <Image
          src={gamesCollage}
          alt="KPWiki Help Center"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            KPWIKI SUPPORT HUB
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight sm:text-5xl">
            HELP <span className="text-red-500">CENTER</span>
          </h1>
          <p className="mx-auto mt-3.5 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Everything you need to navigate KPWiki, request new games or walkthroughs, and get
            direct help from our team.
          </p>
        </div>
      </section>

      {/* Help Topics Grid */}
      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {helpTopics.map(({ icon: Icon, title, description, linkLabel, href }) => (
            <Link
              key={title}
              href={href}
              className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1118] p-6 transition hover:border-red-500/60 hover:bg-[#121824]"
            >
              <div>
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                  <Icon size={22} />
                </div>
                <h2 className="text-lg font-black text-white transition group-hover:text-red-400">
                  {title}
                </h2>
                <p className="mt-2.5 text-xs leading-6 text-gray-400 sm:text-sm">{description}</p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 border-t border-white/10 pt-4 text-xs font-extrabold uppercase tracking-wider text-red-500">
                {linkLabel} <FiArrowRight size={13} />
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Support Banner */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1118] p-7">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-500">
                <FiMessageSquare size={15} /> Direct Support
              </div>
              <h3 className="text-xl font-black text-white">Need Personalized Assistance?</h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Send a message to our editorial and technical support desk for game additions,
                missing screenshots, or account inquiries.
              </p>
            </div>
            <Link
              href="/contact-us"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
            >
              CONTACT SUPPORT <FiArrowRight size={14} />
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1118] p-7">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-500">
                <FiFileText size={15} /> Legal &amp; Compliance
              </div>
              <h3 className="text-xl font-black text-white">Legal Documentation</h3>
              <p className="mt-2 text-sm leading-6 text-gray-400">
                Access our official Terms of Service, Privacy Policy, and Digital Millennium
                Copyright Act (DMCA) procedures.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/terms"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                Terms of Service
              </Link>
              <Link
                href="/privacy-policy"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                Privacy Policy
              </Link>
              <Link
                href="/dmca-policy"
                className="rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/50 hover:text-white"
              >
                DMCA Policy
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
