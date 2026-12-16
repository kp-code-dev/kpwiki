import type { Metadata } from 'next'
import { LegalDocumentLayout, type LegalSection } from '@/components/Legal/LegalDocumentLayout'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms of Service | KPWiki',
  description:
    'Review the Terms of Service governing your access to and use of the KPWiki gaming database, guides, and related services.',
  path: '/terms',
})

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: 'acceptance-of-terms',
    number: 1,
    title: 'ACCEPTANCE OF TERMS',
    icon: 'check',
    paragraphs: [
      'By accessing or using KPWiki, you agree to comply with and be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, please discontinue use of our website.',
    ],
  },
  {
    id: 'use-of-services',
    number: 2,
    title: 'USE OF OUR SERVICES',
    icon: 'book',
    paragraphs: [
      'KPWiki provides video game metadata, storylines, platform listings, screenshots, and editorial walkthrough guides strictly for informational, educational, and personal entertainment purposes.',
    ],
  },
  {
    id: 'user-accounts',
    number: 3,
    title: 'USER ACCOUNTS & SUBMISSIONS',
    icon: 'userCheck',
    paragraphs: [
      'Public visitors may browse KPWiki without creating an account. Authorized administrators and editorial contributors who hold CMS credentials are responsible for maintaining the confidentiality of their login details and all activity under their account.',
    ],
  },
  {
    id: 'user-conduct',
    number: 4,
    title: 'USER CONDUCT',
    icon: 'shield',
    paragraphs: [
      'You agree to use KPWiki responsibly and lawfully. When interacting with our platform, forms, or APIs, you must not:',
    ],
    bullets: [
      'Attempt unauthorized access to administrative panels, databases, or server infrastructure.',
      'Deploy automated scrapers or denial-of-service traffic that degrades site performance for other gamers.',
      'Submit unlawful, abusive, defamatory, or malicious content through our Contact or Guide Request forms.',
    ],
  },
  {
    id: 'intellectual-property',
    number: 5,
    title: 'INTELLECTUAL PROPERTY',
    icon: 'file',
    paragraphs: [
      'Original KPWiki site design, branding, code, and editorial walkthrough guides are protected by copyright laws. All video game titles, characters, cover artworks, screenshots, and publisher trademarks remain the property of their respective game developers, publishers, and licensors (with game metadata powered via IGDB).',
    ],
  },
  {
    id: 'third-party-links',
    number: 6,
    title: 'THIRD-PARTY LINKS & SERVICES',
    icon: 'external',
    paragraphs: [
      'KPWiki may display or link to third-party resources such as IGDB, official game storefronts, or social platforms. We do not control and are not responsible for the content, availability, or privacy practices of third-party websites.',
    ],
  },
  {
    id: 'disclaimers',
    number: 7,
    title: 'DISCLAIMERS',
    icon: 'alert',
    paragraphs: [
      'KPWiki is provided on an "AS IS" and "AS AVAILABLE" basis without warranties of any kind, express or implied. While we strive to keep release dates, platform support, and game guides accurate, game patches and publisher schedules may change without notice.',
    ],
  },
  {
    id: 'limitation-of-liability',
    number: 8,
    title: 'LIMITATION OF LIABILITY',
    icon: 'slash',
    paragraphs: [
      'To the fullest extent permitted by law, KPWiki and its team shall not be liable for any indirect, incidental, special, or consequential damages arising out of your use of, or inability to access, our website or reliance on any information provided herein.',
    ],
  },
  {
    id: 'termination',
    number: 9,
    title: 'TERMINATION OF ACCESS',
    icon: 'lock',
    paragraphs: [
      'We reserve the right to restrict or block access to KPWiki at our sole discretion, without prior notice, for conduct that violates these Terms of Service or threatens platform security.',
    ],
  },
  {
    id: 'changes-to-terms',
    number: 10,
    title: 'CHANGES TO TERMS',
    icon: 'edit',
    paragraphs: [
      'We may revise these Terms of Service from time to time. Updated terms take effect upon posting on this page, and continued use of KPWiki constitutes acceptance of the revised terms.',
    ],
  },
  {
    id: 'governing-law',
    number: 11,
    title: 'GOVERNING LAW',
    icon: 'globe',
    paragraphs: [
      'These Terms of Service shall be governed by and construed in accordance with applicable laws, without regard to conflict of law principles.',
    ],
  },
  {
    id: 'contact-us',
    number: 12,
    title: 'CONTACT US',
    icon: 'mail',
    paragraphs: [
      'If you have any questions about these Terms of Service, please contact us at legal@kpwiki.com or visit our Contact Us page.',
    ],
  },
]

export default function TermsOfServicePage() {
  return (
    <LegalDocumentLayout
      title="TERMS OF SERVICE"
      breadcrumb="Terms of Service"
      lastUpdated="December 2026"
      introText="Welcome to KPWiki. By accessing or using our gaming encyclopedia and database, you agree to be bound by these Terms of Service. Please read them carefully."
      trustTitle="By using KPWiki, you agree to these terms."
      trustSubtitle="Built to keep KPWiki fair, accurate, and accessible for all gamers."
      sections={TERMS_SECTIONS}
    />
  )
}
