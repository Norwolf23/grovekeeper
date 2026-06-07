import type { Metadata } from 'next'
import { Playfair_Display, Crimson_Pro } from 'next/font/google'
import './globals.css'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

const crimson = Crimson_Pro({
  subsets: ['latin'],
  variable: '--font-crimson',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Grovekeeper — Tend your time. Grow your work.',
  description: 'A work timer tracker for people who tend their time.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${playfair.variable} ${crimson.variable}`}>
      <body className="font-body text-forest-text">
        <div className="relative z-10 flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <Header />
            <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-6 md:px-10 md:py-10">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}
