import type { Metadata, Viewport } from 'next'
import { Inter, Geist } from 'next/font/google'
import './globals.css'
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '냉장고 매니저',
  description: '냉장고 식료품을 스마트하게 관리하세요',
  manifest: '/manifest.json',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#10b981',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko" className={cn("font-sans", geist.variable)}>
      <body suppressHydrationWarning className={`${inter.className} bg-gray-50 min-h-screen`}>
        <main className="max-w-md mx-auto min-h-screen bg-white">
          {children}
        </main>
      </body>
    </html>
  )
}
