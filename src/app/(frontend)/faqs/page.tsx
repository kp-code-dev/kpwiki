import type { Metadata } from 'next'
import { FAQsClient } from './FAQsClient'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'Frequently Asked Questions (FAQs) | KPWiki',
  description:
    'Find answers to the most common questions about KPWiki, game data accuracy, IGDB ratings, requesting games, and policies.',
  path: '/faqs',
})

export default function FAQsPage() {
  return <FAQsClient />
}
