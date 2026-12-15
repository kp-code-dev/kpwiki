import type { Metadata } from 'next'
import { ContactClient } from './ContactClient'

export const metadata: Metadata = {
  title: 'Contact Us — Request Games, Guides & Support | KPWiki',
  description:
    'Get in touch with the KPWiki editorial and technical team to request games, suggest walkthrough guides, or report database updates.',
}

export default function ContactUsPage() {
  return <ContactClient />
}
