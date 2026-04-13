import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Debug Tracker',
  description: 'GTM / GA4 tracking debug collaboration tool',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
