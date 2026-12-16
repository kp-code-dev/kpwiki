import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { getPayload } from 'payload'
import configPromise from '@payload-config'

import gamesCollage from '@/assets/games-college.png'
import { FaAndroid, FaApple, FaChevronRight, FaPlaystation, FaWindows, FaXbox } from 'react-icons/fa'
import { BsNintendoSwitch } from 'react-icons/bs'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const revalidate = 120

export const metadata: Metadata = buildPageMetadata({
  title: 'Gaming Platforms — PC, PlayStation, Xbox, Switch & Mobile | KPWiki',
  description:
    'Browse games by platform on KPWiki across PC (Windows), PlayStation 5, PlayStation 4, Xbox Series X|S, Xbox One, Nintendo Switch, Android, and iOS.',
  path: '/platforms',
})

const PLATFORMS = [
  {
    slug: 'pc',
    name: 'PC (Windows)',
    icon: FaWindows,
    tagline: 'Steam, Epic Games, GOG & PC Masterpieces',
    description:
      'Explore high-framerate action titles, strategy classics, indie gems, and sprawling RPGs available on Windows PC.',
  },
  {
    slug: 'ps5',
    name: 'PlayStation 5',
    icon: FaPlaystation,
    tagline: 'Next-Gen Sony Exclusives & Blockbusters',
    description:
      'Discover DualSense-enhanced adventures, cinematic Sony first-party exclusives, and 4K next-gen releases.',
  },
  {
    slug: 'ps4',
    name: 'PlayStation 4',
    icon: FaPlaystation,
    tagline: 'Iconic Generation-Defining Hits',
    description:
      'Browse one of gaming history’s richest libraries, from God of War and Bloodborne to The Last of Us Part II.',
  },
  {
    slug: 'xbox-series',
    name: 'Xbox Series X|S',
    icon: FaXbox,
    tagline: 'Power Your Dreams & Game Pass Favorites',
    description:
      'Find high-performance shooters, open-world racers like Forza Horizon, and day-one RPGs on Xbox Series X|S.',
  },
  {
    slug: 'xbox-one',
    name: 'Xbox One',
    icon: FaXbox,
    tagline: 'Multiplayer Staples & Action Classics',
    description:
      'Explore blockbuster third-party hits, Halo and Forza favorites, and cross-generation adventures.',
  },
  {
    slug: 'switch',
    name: 'Nintendo Switch',
    icon: BsNintendoSwitch,
    tagline: 'Hybrid Console Magic Anywhere',
    description:
      'Dive into Mario, Zelda, Metroidvania hits, and portable RPGs built for home and handheld play.',
  },
  {
    slug: 'android',
    name: 'Android',
    icon: FaAndroid,
    tagline: 'On-the-Go Competitive & Mobile Gaming',
    description:
      'Browse top mobile shooters, battle royales, ports, and pocket-friendly adventures on Android devices.',
  },
  {
    slug: 'ios',
    name: 'iOS (iPhone & iPad)',
    icon: FaApple,
    tagline: 'App Store & Apple Arcade Standouts',
    description:
      'Explore touch-crafted indies, console-grade iOS ports, and competitive multiplayer hits.',
  },
]

export default async function PlatformsPage() {
  const payload = await getPayload({ config: configPromise })
  const { docs: games } = await payload.find({
    collection: 'games',
    limit: 300,
    depth: 0,
  })

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/10 py-16 sm:py-20">
        <Image
          src={gamesCollage}
          alt="Gaming platforms"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-[1440px] px-6 text-center md:px-10">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-red-500">
            EXPLORE BY ECOSYSTEM
          </p>
          <h1 className="text-3xl font-black uppercase tracking-tight sm:text-5xl">
            GAMING <span className="text-red-500">PLATFORMS</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-gray-300 sm:text-base">
            Select your preferred gaming platform to browse compatible titles, ratings, and release
            details across the KPWiki catalog.
          </p>
        </div>
      </section>

      {/* Platforms Grid */}
      <section className="mx-auto mt-12 max-w-[1440px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map(({ slug, name, icon: Icon, tagline, description }) => {
            const count = games.filter((g) =>
              (g.platforms || []).includes(slug as never),
            ).length

            return (
              <Link
                key={slug}
                href={`/games?platform=${slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1118] p-6 transition hover:border-red-500/60 hover:bg-[#121824]"
              >
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-13 w-13 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-500 transition group-hover:bg-red-600 group-hover:text-white">
                      <Icon size={24} />
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-gray-300">
                      {count} {count === 1 ? 'Game' : 'Games'}
                    </span>
                  </div>

                  <h2 className="text-lg font-black text-white transition group-hover:text-red-400">
                    {name}
                  </h2>
                  <p className="mt-1 text-xs font-semibold text-red-400">{tagline}</p>
                  <p className="mt-3 text-xs leading-6 text-gray-400 sm:text-sm">{description}</p>
                </div>

                <div className="mt-6 flex items-center gap-1.5 border-t border-white/10 pt-4 text-xs font-extrabold uppercase tracking-wider text-red-500 group-hover:text-red-400">
                  Browse {name} <FaChevronRight size={10} />
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </main>
  )
}
