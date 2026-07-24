import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'DeutschMeister — AI German Language Tutor',
    template: '%s | DeutschMeister',
  },
  description:
    'Reach German fluency faster with an AI-powered tutor. Interactive conversations, instant grammar correction, and personalized CEFR-level lessons.',
  keywords: ['German learning', 'AI tutor', 'language learning', 'CEFR', 'Deutsch', 'German lessons'],
  openGraph: {
    title: 'DeutschMeister — AI German Language Tutor',
    description: 'Learn German with AI — personalized, interactive, and effective.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased bg-[#0a0b0f] text-white`}>
        {children}
      </body>
    </html>
  )
}
