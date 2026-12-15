import 'dotenv/config'
import { getPayload } from 'payload'
import config from '@payload-config'

async function updateNavigation() {
  const payload = await getPayload({ config })

  await payload.updateGlobal({
    slug: 'header',
    context: { disableRevalidate: true },
    data: {
      navItems: [
        { link: { type: 'custom', url: '/', label: 'HOME' } },
        { link: { type: 'custom', url: '/games', label: 'GAMES' } },
        { link: { type: 'custom', url: '/about', label: 'ABOUT' } },
        { link: { type: 'custom', url: '/faqs', label: 'FAQS' } },
        { link: { type: 'custom', url: '/guides', label: 'GUIDES' } },
      ],
    },
  })

  await payload.updateGlobal({
    slug: 'footer',
    context: { disableRevalidate: true },
    data: {
      explore: [
        { link: { type: 'custom', url: '/games', label: 'All Games' } },
        { link: { type: 'custom', url: '/games?category=popular', label: 'Popular Games' } },
        { link: { type: 'custom', url: '/games?category=upcoming', label: 'Upcoming Games' } },
        { link: { type: 'custom', url: '/games?category=top-rated', label: 'Top Rated Games' } },
        { link: { type: 'custom', url: '/platforms', label: 'Platforms' } },
      ],
      about: [
        { link: { type: 'custom', url: '/about', label: 'About KPWiki' } },
        { link: { type: 'custom', url: '/about#mission', label: 'Our Mission' } },
        { link: { type: 'custom', url: '/about#team', label: 'Team' } },
        { link: { type: 'custom', url: '/contact-us', label: 'Contact Us' } },
      ],
      help: [
        { link: { type: 'custom', url: '/faqs', label: 'FAQs' } },
        { link: { type: 'custom', url: '/guides', label: 'Gaming Guides' } },
        { link: { type: 'custom', url: '/help-center', label: 'Help Center' } },
      ],
      legal: [
        { link: { type: 'custom', url: '/privacy-policy', label: 'Privacy Policy' } },
        { link: { type: 'custom', url: '/terms', label: 'Terms of Service' } },
        { link: { type: 'custom', url: '/dmca-policy', label: 'DMCA Policy' } },
        { link: { type: 'custom', url: '/sitemap', label: 'Sitemap' } },
      ],
    },
  })

  console.log('✓ Header and Footer globals updated cleanly in Payload DB!')
  process.exit(0)
}

updateNavigation().catch((err) => {
  console.error(err)
  process.exit(1)
})
