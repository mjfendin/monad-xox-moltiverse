import React from "react"
import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'MONAD XOX - AI Agent Game on Monad',
  description: 'Play Tic-Tac-Toe against an AI agent on the Monad blockchain. Choose Easy (3x3), Normal (4x4), or Hard (5x5) difficulty. Powered by Monad Mainnet.',
  keywords: ['monad', 'blockchain', 'game', 'tic-tac-toe', 'xox', 'ai', 'web3'],
}

export const viewport: Viewport = {
  themeColor: '#7c3aed',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  )
}
