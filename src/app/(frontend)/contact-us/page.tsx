import type { Metadata } from 'next'
import { ContactClient } from './ContactClient'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact Us — Request Games, Guides & Support | KPWiki',
  description:
    'Get in touch with the KPWiki editorial and technical team to request games, suggest walkthrough guides, or report database updates.',
  path: '/contact-us',
})

export default function ContactUsPage() {
  return <ContactClient />
}
