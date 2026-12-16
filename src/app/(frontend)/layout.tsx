import React from 'react'
import Script from 'next/script'

import { cn } from '@/utilities/ui'
import type { Metadata } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'

import { Providers } from '@/providers'
import { draftMode } from 'next/headers'
import { Header } from '@/Header/Component'
import { Footer } from '@/Footer/Component'
import { AdminBar } from '@/components/AdminBar'
import { Analytics } from '@vercel/analytics/next'
import { InitTheme } from '@/providers/Theme/InitTheme'
import {
  DEFAULT_OG_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_TITLE,
  SITE_URL,
  mergeOpenGraph,
} from '@/utilities/mergeOpenGraph'

import { SpeedInsights } from '@vercel/speed-insights/next'

import './globals.css'

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html className={cn(GeistSans.variable, GeistMono.variable)} lang="en" suppressHydrationWarning>
      <head>
        <InitTheme />
      </head>
      <body>
        <Providers>
          {isEnabled && (
            <AdminBar
              adminBarProps={{
                preview: isEnabled,
              }}
            />
          )}

          <Header />
          {children}
          <Footer />
        </Providers>

        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-TGG4K58D"
          strategy="afterInteractive"
        />
        <Script id="gtag-init-1" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtm.js?id=GTM-P3S49PQT"
          strategy="afterInteractive"
        />
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6961263690991258"
          strategy="lazyOnload"
          crossOrigin="anonymous"
        />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: DEFAULT_OG_TITLE,
    template: '%s | KPWiki',
  },

  description: DEFAULT_OG_DESCRIPTION,

  openGraph: mergeOpenGraph(),

  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_OG_TITLE,
    description: DEFAULT_OG_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },

  icons: {
    icon: [
      { url: '/icon.ico', sizes: '32x32' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
  },
}
