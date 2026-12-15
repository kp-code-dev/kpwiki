'use client'

import { useHeaderTheme } from '@/providers/HeaderTheme'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'

import type { Header } from '@/payload-types'

import { Logo } from '@/components/Logo/Logo'
import { HeaderNav } from './Nav'

import localFont from 'next/font/local'

import { FaFire } from 'react-icons/fa'
import { FiX, FiSun, FiMoon, FiSearch, FiMenu, FiArrowRight } from 'react-icons/fi'

const pricedown = localFont({
  src: '../assets/fonts/Pricedown.otf',
  display: 'swap',
})

interface HeaderClientProps {
  data: Header
}

const popularSearches = ['Grand Theft Auto V', 'Elden Ring', 'Cyberpunk 2077', 'God of War', 'Red Dead Redemption 2']

const quickLinks = [
  { title: 'All Games Database', href: '/games', tag: 'Games' },
  { title: 'Top Rated Games', href: '/games?category=top-rated', tag: 'Games' },
  { title: 'Gaming Guides & Walkthroughs', href: '/guides', tag: 'Guides' },
  { title: 'Frequently Asked Questions', href: '/faqs', tag: 'FAQs' },
  { title: 'Browse by Platform', href: '/platforms', tag: 'Platforms' },
]

const fallbackNav = [
  { label: 'HOME', href: '/' },
  { label: 'GAMES', href: '/games' },
  { label: 'ABOUT', href: '/about' },
  { label: 'FAQS', href: '/faqs' },
  { label: 'GUIDES', href: '/guides' },
]

export const HeaderClient: React.FC<HeaderClientProps> = ({ data }) => {
  const [theme, setTheme] = useState<string | null>(null)
  const { headerTheme, setHeaderTheme } = useHeaderTheme()
  const pathname = usePathname()
  const router = useRouter()

  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const searchRef = useRef<HTMLInputElement>(null)

  const filteredQuickLinks = quickLinks.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  useEffect(() => {
    const handleKeyboard = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }

      if (event.key === 'Escape') {
        setSearchOpen(false)
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyboard)
    return () => window.removeEventListener('keydown', handleKeyboard)
  }, [])

  useEffect(() => {
    if (searchOpen) {
      searchRef.current?.focus()
    } else {
      setSearchQuery('')
    }
  }, [searchOpen])

  useEffect(() => {
    setMobileMenuOpen(false)
    setHeaderTheme(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname])

  useEffect(() => {
    if (headerTheme && headerTheme !== theme) setTheme(headerTheme)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headerTheme])

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark'
    setTheme(nextTheme)
    setHeaderTheme(nextTheme)
    document.documentElement.setAttribute('data-theme', nextTheme)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    const q = searchQuery.trim()
    setSearchOpen(false)
    router.push(`/games?q=${encodeURIComponent(q)}`)
  }

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#05080c]/95 text-white backdrop-blur-md"
      {...(theme ? { 'data-theme': theme } : {})}
    >
      <div className="mx-auto flex min-h-[74px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 md:px-10">
        {/* Mobile Hamburger + Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden"
          >
            {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>

          <Link href="/" className="flex shrink-0 items-center gap-2">
            <Logo loading="eager" priority="high" />
            <span className={`${pricedown.className} text-3xl text-white`}>Wiki</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden items-center md:flex">
          {data?.navItems && data.navItems.length > 0 ? (
            <HeaderNav data={data} />
          ) : (
            <nav className="flex items-center gap-8">
              {fallbackNav.map((item) => {
                const isActive =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`relative text-sm font-semibold transition-colors hover:text-red-500 ${
                      isActive ? 'text-red-500' : 'text-white'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute -bottom-[7px] left-0 h-[2px] w-full bg-red-500" />
                    )}
                  </Link>
                )
              })}
            </nav>
          )}
        </div>

        {/* Search + Theme Toggle */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-10 items-center gap-3 rounded-lg border border-white/15 bg-white/[0.03] px-3 text-left text-gray-400 transition hover:border-white/35 hover:bg-white/[0.06] sm:w-[16rem] sm:px-4 lg:w-[20rem]"
          >
            <FiSearch size={17} className="shrink-0" />
            <span className="hidden flex-1 truncate text-sm sm:inline">
              Search games, genres, guides...
            </span>
            <kbd className="hidden rounded-md bg-white/10 px-2 py-0.5 text-xs lg:inline">⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:border-red-500 hover:bg-red-500/10"
          >
            {theme === 'dark' ? (
              <FiSun size={18} className="text-yellow-400" />
            ) : (
              <FiMoon size={18} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#070a10] px-6 py-5 md:hidden">
          <nav className="flex flex-col gap-3">
            {fallbackNav.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2.5 text-sm font-bold tracking-wider transition ${
                    isActive
                      ? 'bg-red-500/15 text-red-500'
                      : 'text-gray-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 px-4 pt-[10vh] backdrop-blur-sm"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-[#101318] shadow-2xl shadow-black/60"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Search Input Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-white/10 px-5 py-4"
            >
              <FiSearch size={20} className="shrink-0 text-red-500" />

              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search games, developers, genres, or guides..."
                className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-gray-500"
              />

              {searchQuery.trim() && (
                <button
                  type="submit"
                  className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-500"
                >
                  Search
                </button>
              )}

              <kbd className="hidden rounded border border-white/10 px-2 py-1 text-xs text-gray-400 sm:inline">
                ESC
              </kbd>

              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="rounded-md p-1.5 text-gray-400 transition hover:bg-white/10 hover:text-white"
              >
                <FiX size={19} />
              </button>
            </form>

            <div className="max-h-[65vh] overflow-y-auto p-5">
              {/* Popular Searches */}
              <div className="mb-6">
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                  <FaFire className="text-red-500" size={14} />
                  Popular Searches
                </h3>

                <div className="flex flex-wrap gap-2">
                  {popularSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false)
                        router.push(`/games?q=${encodeURIComponent(term)}`)
                      }}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-gray-300 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-white"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Navigation */}
              <div>
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-widest text-gray-400">
                  Quick Navigation
                </h3>

                <div className="space-y-1">
                  {filteredQuickLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setSearchOpen(false)}
                      className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm text-gray-300 transition hover:bg-red-500/10 hover:text-white"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">
                          {item.tag}
                        </span>
                        <span>{item.title}</span>
                      </div>
                      <FiArrowRight
                        size={14}
                        className="text-gray-500 transition group-hover:translate-x-0.5 group-hover:text-red-500"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 px-5 py-3 text-xs text-gray-500">
              Press <strong className="text-gray-300">Enter</strong> to search across the entire
              KPWiki games catalog.
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
