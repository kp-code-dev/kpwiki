import Link from 'next/link'
import { getCachedGlobal } from '@/utilities/getGlobals'
import { CMSLink } from '@/components/Link'
import { Logo } from '@/components/Logo/Logo'

import localFont from 'next/font/local'
import { FaYoutube, FaInstagram, FaGithub, FaLinkedin, FaFacebook } from 'react-icons/fa'

const pricedown = localFont({
  src: '../assets/fonts/Pricedown.otf',
  display: 'swap',
})

const socialLinks = [
  { label: 'Facebook', href: 'https://www.facebook.com/kpcodedev', icon: <FaFacebook /> },
  { label: 'Instagram', href: 'https://www.instagram.com/kp_code_dev', icon: <FaInstagram /> },
  { label: 'YouTube', href: 'https://www.youtube.com/@codeandlifewithkp', icon: <FaYoutube /> },
  { label: 'GitHub', href: 'https://www.github.com/kp-code-dev', icon: <FaGithub /> },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kalpeshmevada', icon: <FaLinkedin /> },
]

const DEFAULT_FOOTER_SECTIONS = [
  {
    title: 'EXPLORE',
    fallbackLinks: [
      { label: 'All Games', href: '/games' },
      { label: 'Popular Games', href: '/games?category=popular' },
      { label: 'Upcoming Games', href: '/games?category=upcoming' },
      { label: 'Top Rated Games', href: '/games?category=top-rated' },
      { label: 'Platforms', href: '/platforms' },
    ],
  },
  {
    title: 'ABOUT',
    fallbackLinks: [
      { label: 'About KPWiki', href: '/about' },
      { label: 'Our Mission', href: '/about#mission' },
      { label: 'Team', href: '/about#team' },
      { label: 'Contact Us', href: '/contact-us' },
    ],
  },
  {
    title: 'HELP',
    fallbackLinks: [
      { label: 'FAQs', href: '/faqs' },
      { label: 'Gaming Guides', href: '/guides' },
      { label: 'Help Center', href: '/help-center' },
    ],
  },
  {
    title: 'LEGAL',
    fallbackLinks: [
      { label: 'Privacy Policy', href: '/privacy-policy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'DMCA Policy', href: '/dmca-policy' },
      { label: 'Sitemap', href: '/sitemap' },
    ],
  },
]

export async function Footer() {
  const footerData = await getCachedGlobal('footer', 1)()

  const cmsMap: Record<string, typeof footerData.explore> = {
    EXPLORE: footerData?.explore,
    ABOUT: footerData?.about,
    HELP: footerData?.help,
    LEGAL: footerData?.legal,
  }

  return (
    <footer className="mt-auto border-t border-white/10 bg-[#05070b] text-white">
      <div className="mx-auto max-w-[1440px] px-6 py-14 md:px-10">
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1.35fr_1fr_1fr_1fr_1fr_1.45fr]">
          {/* BRAND */}
          <div className="space-y-5">
            <Link href="/" className="inline-flex items-center gap-2">
              <Logo />
              <span className={`${pricedown.className} text-3xl text-white`}>Wiki</span>
            </Link>
            <p className="max-w-xs text-sm leading-6 text-gray-400">
              Your ultimate gaming encyclopedia. Explore, discover, and know everything about your
              favorite games across every platform.
            </p>

            <div className="flex items-center gap-3">
              {socialLinks.map(({ label, href, icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-base text-gray-400 transition hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-500"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* FOOTER LINK COLUMNS */}
          {DEFAULT_FOOTER_SECTIONS.map((section) => {
            const cmsItems = cmsMap[section.title] || []
            const hasValidCmsItems = cmsItems.length > 0

            return (
              <div key={section.title}>
                <details className="group" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between border-b border-white/10 py-3 text-sm font-bold uppercase tracking-wider text-white xl:cursor-default xl:border-0 xl:py-0 xl:pb-4">
                    {section.title}
                    <span className="text-gray-400 xl:hidden">+</span>
                  </summary>

                  <nav className="flex flex-col gap-3 py-4 xl:py-0">
                    {hasValidCmsItems
                      ? cmsItems.map(({ link }, index) => (
                          <CMSLink
                            key={index}
                            {...link}
                            className="text-sm text-gray-400 transition hover:text-red-500"
                          />
                        ))
                      : section.fallbackLinks.map((item) => (
                          <Link
                            key={item.label}
                            href={item.href}
                            className="text-sm text-gray-400 transition hover:text-red-500"
                          >
                            {item.label}
                          </Link>
                        ))}
                  </nav>
                </details>
              </div>
            )
          })}

          {/* MISSING GAME & DATABASE HIGHLIGHTS */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="text-xs font-black uppercase tracking-widest text-red-500">
              COMMUNITY &amp; DATABASE
            </p>
            <h3 className="text-base font-bold text-white">Missing a Game?</h3>
            <p className="text-xs leading-6 text-gray-400">
              Help us keep KPWiki complete. Report any missing title or metadata correction and our
              team will add it to the catalog.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <Link
                href="/contact-us?topic=Report%20Missing%20Game"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-red-500"
              >
                Report Missing Game
              </Link>
              <Link
                href="/games"
                className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:border-red-500/60 hover:text-white"
              >
                Browse Catalog
              </Link>
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-xs text-gray-500 md:flex-row">
          <p>© {new Date().getFullYear()} KPWiki. All rights reserved.</p>
          <span>Made with passion for gamers worldwide.</span>
        </div>
      </div>
    </footer>
  )
}
