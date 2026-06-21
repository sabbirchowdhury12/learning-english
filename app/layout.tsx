import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { PasswordGate } from '@/components/password-gate'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'English Learning Platform',
  description: 'Personal English Learning Platform',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className} suppressHydrationWarning>
        <Providers>
          <PasswordGate>{children}</PasswordGate>
        </Providers>
      </body>
    </html>
  )
}
