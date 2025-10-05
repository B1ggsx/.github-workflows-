import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Go Platinum With Me - Music Career Acceleration Platform',
  description: 'AI-powered music analytics, competitor intelligence, DJ discovery, and professional release management to accelerate your music career to platinum status.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}