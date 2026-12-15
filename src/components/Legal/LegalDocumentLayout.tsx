'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import gamesCollage from '@/assets/games-college.png'
import {
  FiAlertCircle,
  FiBook,
  FiCheckCircle,
  FiChevronDown,
  FiChevronRight,
  FiDatabase,
  FiEdit3,
  FiExternalLink,
  FiEye,
  FiFileText,
  FiGlobe,
  FiLock,
  FiMail,
  FiRefreshCw,
  FiShield,
  FiSlash,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi'

const ICON_MAP = {
  shield: FiShield,
  database: FiDatabase,
  eye: FiEye,
  users: FiUsers,
  lock: FiLock,
  check: FiCheckCircle,
  refresh: FiRefreshCw,
  mail: FiMail,
  file: FiFileText,
  book: FiBook,
  external: FiExternalLink,
  alert: FiAlertCircle,
  slash: FiSlash,
  edit: FiEdit3,
  globe: FiGlobe,
  userCheck: FiUserCheck,
} as const

export type LegalSection = {
  id: string
  number: number
  title: string
  icon: keyof typeof ICON_MAP
  paragraphs: string[]
  bullets?: string[]
}

export function LegalDocumentLayout({
  title,
  breadcrumb,
  lastUpdated,
  introText,
  trustTitle,
  trustSubtitle,
  sections,
}: {
  title: string
  breadcrumb: string
  lastUpdated: string
  introText: string
  trustTitle: string
  trustSubtitle: string
  sections: LegalSection[]
}) {
  const [activeId, setActiveId] = useState<string>(sections[0]?.id || '')
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({})

  const toggleSection = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <main className="min-h-screen bg-[#07090e] pb-20 text-white">
      {/* ─── HERO BANNER ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-white/10 py-14 sm:py-18">
        <Image
          src={gamesCollage}
          alt={title}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-black/50" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <h1 className="text-3xl font-black uppercase tracking-wide text-white sm:text-5xl">
            {title}
          </h1>

          <div className="mt-3 inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">
            <Link href="/" className="text-gray-300 transition hover:text-white">
              Home
            </Link>
            <FiChevronRight size={14} className="text-gray-500" />
            <span className="text-red-500">{breadcrumb}</span>
          </div>
        </div>
      </section>

      {/* ─── TWO-COLUMN LEGAL LAYOUT ────────────────────────────────── */}
      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-1 items-start gap-8 px-6 md:px-10 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* Left Sticky Sidebar: ON THIS PAGE + Trust Card */}
        <aside className="hidden space-y-6 lg:sticky lg:top-24 lg:block">
          <div className="rounded-2xl border border-white/10 bg-[#0d1118] p-5">
            <h2 className="mb-4 text-xs font-black uppercase tracking-widest text-white">
              ON THIS PAGE
            </h2>

            <nav className="space-y-1">
              {sections.map((sec) => {
                const Icon = ICON_MAP[sec.icon] || FiFileText
                const isActive = activeId === sec.id
                return (
                  <a
                    key={sec.id}
                    href={`#${sec.id}`}
                    onClick={() => setActiveId(sec.id)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs transition ${
                      isActive
                        ? 'bg-red-500/15 font-bold text-red-400'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon size={14} className="shrink-0 text-red-500/80" />
                      <span className="truncate">
                        {sec.number}. {sec.title}
                      </span>
                    </span>
                    <FiChevronDown size={13} className="-rotate-90 shrink-0 opacity-60" />
                  </a>
                )
              })}
            </nav>
          </div>

          <div className="rounded-2xl border border-red-500/25 bg-[#0d1118] p-5">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-500">
                <FiShield size={20} />
              </div>
              <div>
                <h3 className="text-xs font-bold leading-5 text-white">{trustTitle}</h3>
                <p className="mt-1.5 text-xs leading-5 text-gray-400">{trustSubtitle}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Document Sections */}
        <div>
          <div className="mb-7 rounded-2xl border border-white/10 bg-[#0d1118] p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-red-500">
              Last updated: {lastUpdated}
            </p>
            <p className="mt-2.5 text-sm leading-7 text-gray-300">{introText}</p>
          </div>

          <div className="space-y-4">
            {sections.map((sec) => {
              const Icon = ICON_MAP[sec.icon] || FiFileText
              const isCollapsed = Boolean(collapsedIds[sec.id])

              return (
                <section
                  key={sec.id}
                  id={sec.id}
                  className="scroll-mt-24 overflow-hidden rounded-2xl border border-white/10 bg-[#0d1118] transition hover:border-white/20"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-expanded={!isCollapsed}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 text-red-500">
                        <Icon size={18} />
                      </div>
                      <h2 className="text-sm font-black uppercase tracking-wide text-white sm:text-base">
                        {sec.number}. {sec.title}
                      </h2>
                    </div>
                    <FiChevronDown
                      size={18}
                      className={`shrink-0 text-gray-400 transition-transform ${
                        isCollapsed ? '-rotate-90' : 'rotate-0'
                      }`}
                    />
                  </button>

                  {!isCollapsed && (
                    <div className="border-t border-white/10 px-5 pb-6 pt-4 text-sm leading-7 text-gray-300 sm:px-6 sm:pl-20">
                      <div className="space-y-3">
                        {sec.paragraphs.map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </div>

                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="mt-3 space-y-2">
                          {sec.bullets.map((bullet) => (
                            <li key={bullet} className="flex items-start gap-2.5 text-gray-300">
                              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </section>
              )
            })}
          </div>
        </div>
      </div>
    </main>
  )
}
