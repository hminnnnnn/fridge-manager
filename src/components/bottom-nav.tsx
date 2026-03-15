'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { href: '/dashboard', label: '냉장고', icon: '🧊' },
  { href: '/scan', label: '스캔', icon: '📷' },
  { href: '/settings', label: '설정', icon: '⚙️' },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="max-w-md mx-auto flex justify-around">
        {NAV_ITEMS.map(({ href, label, icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center py-2 px-4 text-xs ${
                isActive ? 'text-emerald-600' : 'text-gray-500'
              }`}
            >
              <span className="text-xl mb-0.5">{icon}</span>
              <span className={isActive ? 'font-semibold' : ''}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
