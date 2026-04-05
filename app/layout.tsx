import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'Nashik Engineering Guide — Admissions · Placements · Cutoffs · AI-powered',
  description: 'AI-powered guide for Nashik engineering colleges. Compare admissions, cutoffs, placements, and fees across KK Wagh, KBTCOE, and MET-BKC with intelligent insights.',
  keywords: ['admissions', 'cutoffs', 'placement', 'nashik', 'engineering', 'colleges', 'KK Wagh', 'KBTCOE', 'MET-BKC', 'analytics', 'fees'],
  authors: [{ name: 'Nashik Engineering Guide' }],
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Nashik Engineering Guide — Admissions · Placements · Cutoffs',
    description: 'Compare admissions, cutoffs, placements, and fees across Nashik engineering colleges with AI-powered insights',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#F8FAFC' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased bg-background text-foreground transition-colors duration-300">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
