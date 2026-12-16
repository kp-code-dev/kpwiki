import type { Metadata } from 'next'
import { LegalDocumentLayout, type LegalSection } from '@/components/Legal/LegalDocumentLayout'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'DMCA Policy — Copyright & Takedown Procedures | KPWiki',
  description:
    'KPWiki respects intellectual property rights and complies with the Digital Millennium Copyright Act (DMCA). Review our copyright notice and takedown process.',
  path: '/dmca-policy',
})

const DMCA_SECTIONS: LegalSection[] = [
  {
    id: 'introduction',
    number: 1,
    title: 'INTRODUCTION',
    icon: 'shield',
    paragraphs: [
      'KPWiki respects the intellectual property rights of game developers, publishers, artists, and content creators, and expects our users and contributors to do the same. We comply with the Digital Millennium Copyright Act ("DMCA") and respond promptly to valid notices of alleged copyright infringement.',
    ],
  },
  {
    id: 'copyright-fair-use',
    number: 2,
    title: 'INFORMATIONAL WIKI & MEDIA ATTRIBUTION',
    icon: 'file',
    paragraphs: [
      'KPWiki operates as a non-commercial/informational gaming encyclopedia utilizing official press/IGDB game metadata, promotional cover art, and screenshots for commentary, reference, and identification purposes. All game trademarks and visual assets remain the exclusive property of their respective copyright holders.',
    ],
  },
  {
    id: 'reporting-infringement',
    number: 3,
    title: 'REPORTING COPYRIGHT INFRINGEMENT',
    icon: 'mail',
    paragraphs: [
      'If you are a copyright owner (or authorized to act on behalf of one) and believe material accessible on KPWiki infringes your copyright, please submit a written DMCA takedown notice containing the following information:',
    ],
    bullets: [
      'A physical or electronic signature of the copyright owner or person authorized to act on their behalf.',
      'Clear identification of the copyrighted work claimed to have been infringed.',
      'The exact KPWiki URL(s) where the allegedly infringing material is located so we can locate it immediately.',
      'Your contact information, including full name, mailing address, telephone number, and email address.',
      'A statement that you have a good-faith belief that use of the material in the manner complained of is not authorized by the copyright owner, its agent, or the law.',
      'A statement, made under penalty of perjury, that the information in your notice is accurate and that you are the copyright owner or authorized to act on the owner’s behalf.',
    ],
  },
  {
    id: 'counter-notice',
    number: 4,
    title: 'COUNTER-NOTIFICATION PROCEDURE',
    icon: 'users',
    paragraphs: [
      'If material you contributed was removed or disabled as a result of a mistake or misidentification, you may send a written counter-notice to our Designated Agent including your contact details, identification of the removed content, a statement under penalty of perjury of good-faith belief, and consent to applicable jurisdiction.',
    ],
  },
  {
    id: 'repeat-infringers',
    number: 5,
    title: 'REPEAT INFRINGERS',
    icon: 'slash',
    paragraphs: [
      'In accordance with the DMCA, KPWiki maintains a policy of terminating contributor privileges or blocking submissions from users who are found to be repeat copyright infringers.',
    ],
  },
  {
    id: 'good-faith',
    number: 6,
    title: 'GOOD FAITH & MISREPRESENTATION',
    icon: 'check',
    paragraphs: [
      'Please note that under Section 512(f) of the DMCA, any person who knowingly materially misrepresents that material or activity is infringing may be subject to liability for damages.',
    ],
  },
  {
    id: 'changes-to-policy',
    number: 7,
    title: 'CHANGES TO THIS POLICY',
    icon: 'edit',
    paragraphs: [
      'KPWiki reserves the right to update this DMCA Policy as needed. Any revisions will be published on this page with an updated effective date.',
    ],
  },
  {
    id: 'contact-agent',
    number: 8,
    title: 'DESIGNATED COPYRIGHT AGENT CONTACT',
    icon: 'mail',
    paragraphs: [
      'Please send all DMCA takedown notices and counter-notifications to legal@kpwiki.com (Subject: "DMCA Notice — KPWiki") or submit directly via our Contact Us page under "Copyright / DMCA Inquiry".',
    ],
  },
]

export default function DMCAPolicyPage() {
  return (
    <LegalDocumentLayout
      title="DMCA POLICY"
      breadcrumb="DMCA Policy"
      lastUpdated="December 2026"
      introText="KPWiki respects the intellectual property rights of others and complies with the Digital Millennium Copyright Act (DMCA). This policy outlines our procedure for addressing copyright claims."
      trustTitle="We respect intellectual property rights."
      trustSubtitle="Our policy is to respond promptly to any valid DMCA claim that complies with applicable law."
      sections={DMCA_SECTIONS}
    />
  )
}
