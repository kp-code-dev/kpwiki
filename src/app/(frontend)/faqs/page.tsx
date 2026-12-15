import type { Metadata } from 'next'
import { FAQsClient } from './FAQsClient'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (FAQs) | KPWiki',
  description:
    'Find answers to the most common questions about KPWiki, game data accuracy, IGDB ratings, requesting games, and policies.',
}

export default function FAQsPage() {
  return <FAQsClient />
}
