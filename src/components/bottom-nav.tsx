'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Refrigerator, ScanLine, ChefHat, Settings } from 'lucide-react'

const NAV_ITEMS = [
  { href: '/dashboard', label: '냉장고', icon: Refrigerator },
  { href: '/scan', label: '스캔', icon: ScanLine },
  { href: '/recipes', label: '레시피', icon: ChefHat },
  { href: '/settings', label: '설정', icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-t border-gray-200/60 z-50">
      <div className="max-w-md mx-auto flex justify-around">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center gap-0.5 py-2.5 px-3 text-xs transition-colors ${
                isActive
                  ? 'text-emerald-600'
                  : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Icon className={`size-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.5]'}`} />
              <span className={isActive ? 'font-semibold' : 'font-medium'}>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
