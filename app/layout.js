import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'Streets OS - Music Analytics Dashboard',
  description: 'Track your music performance across YouTube and Instagram with real-time analytics and automated reporting.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}