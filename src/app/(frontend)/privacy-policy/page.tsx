import type { Metadata } from 'next'
import { LegalDocumentLayout, type LegalSection } from '@/components/Legal/LegalDocumentLayout'

import { buildPageMetadata } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | KPWiki',
  description:
    'Read the KPWiki Privacy Policy to understand how we collect, use, and protect your personal information when browsing our gaming encyclopedia.',
  path: '/privacy-policy',
})

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'introduction',
    number: 1,
    title: 'INTRODUCTION',
    icon: 'shield',
    paragraphs: [
      'This Privacy Policy explains how KPWiki ("we", "our", or "us") collects, uses, discloses, and safeguards your information when you visit our gaming encyclopedia and game database website.',
      'We respect your privacy and are committed to keeping our platform transparent, minimal in data collection, and safe for gamers worldwide.',
    ],
  },
  {
    id: 'information-we-collect',
    number: 2,
    title: 'INFORMATION WE COLLECT',
    icon: 'database',
    paragraphs: [
      'You can browse all game pages, screenshots, ratings, and walkthrough guides without registering an account. Depending on how you interact with KPWiki, we may collect:',
    ],
    bullets: [
      'Voluntary Contact Data: Your name, email address, and message content when you submit our Contact Us form or subscribe to the Stay Updated newsletter.',
      'Technical & Usage Data: Anonymized browser type, device viewport, pages visited, and performance metrics (via Vercel Analytics / Speed Insights) to keep page loads fast.',
    ],
  },
  {
    id: 'how-we-use-information',
    number: 3,
    title: 'HOW WE USE INFORMATION',
    icon: 'eye',
    paragraphs: [
      'We use the limited information we collect strictly to operate, maintain, and improve KPWiki:',
    ],
    bullets: [
      'Deliver accurate game details, search results, and personalized dark/light theme preferences.',
      'Respond to game addition requests, guide suggestions, or technical bug reports sent via Contact Us.',
      'Monitor site stability, prevent automated abuse, and optimize performance across desktop and mobile devices.',
    ],
  },
  {
    id: 'information-sharing',
    number: 4,
    title: 'INFORMATION SHARING',
    icon: 'users',
    paragraphs: [
      'We do not sell, rent, or trade your personal information to third parties. Information is shared only with trusted infrastructure providers (such as hosting, database, and email delivery services) strictly to operate KPWiki under confidentiality obligations, or when required by applicable law.',
    ],
  },
  {
    id: 'cookies-tracking',
    number: 5,
    title: 'COOKIES & TRACKING TECHNOLOGIES',
    icon: 'globe',
    paragraphs: [
      'KPWiki uses lightweight local storage and essential cookies to remember your UI preferences (such as dark/light theme selection) and aggregate anonymous traffic metrics. You can clear or disable cookies anytime in your browser settings without losing access to public game pages.',
    ],
  },
  {
    id: 'data-security',
    number: 6,
    title: 'DATA SECURITY',
    icon: 'lock',
    paragraphs: [
      'We implement industry-standard HTTPS encryption, access controls, and secure cloud storage practices to protect submitted information against unauthorized access, alteration, or disclosure. While no internet transmission is 100% immune to risk, we continuously review our security posture.',
    ],
  },
  {
    id: 'your-rights',
    number: 7,
    title: 'YOUR RIGHTS',
    icon: 'userCheck',
    paragraphs: [
      'Depending on your jurisdiction, you have the right to request access to, correction of, or deletion of any personal information you have submitted to us (such as newsletter subscriptions or support messages), as well as the right to opt out of communications at any time.',
    ],
  },
  {
    id: 'childrens-privacy',
    number: 8,
    title: "CHILDREN'S PRIVACY",
    icon: 'alert',
    paragraphs: [
      'KPWiki is a general-audience gaming encyclopedia and does not knowingly collect personal information from children under the age of 13. If you believe a child under 13 has submitted personal data to us, please contact us and we will promptly delete it.',
    ],
  },
  {
    id: 'changes-to-policy',
    number: 9,
    title: 'CHANGES TO THIS POLICY',
    icon: 'refresh',
    paragraphs: [
      'We may update this Privacy Policy periodically to reflect new site features or legal requirements. Any changes will be posted on this page with an updated revision date at the top.',
    ],
  },
  {
    id: 'contact-us',
    number: 10,
    title: 'CONTACT US',
    icon: 'mail',
    paragraphs: [
      'If you have any questions or requests regarding this Privacy Policy, please reach out to us at privacy@kpwiki.com or through our Contact Us page.',
    ],
  },
]

export default function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      title="PRIVACY POLICY"
      breadcrumb="Privacy Policy"
      lastUpdated="December 2026"
      introText="At KPWiki, your privacy is one of our top priorities. This Privacy Policy outlines the types of information collected by KPWiki and how we use and safeguard it."
      trustTitle="Your privacy is important to us."
      trustSubtitle="We never sell your personal data and collect only what is needed to run KPWiki."
      sections={PRIVACY_SECTIONS}
    />
  )
}
