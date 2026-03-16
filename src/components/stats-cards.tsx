'use client'

import { Package, AlertTriangle, XCircle } from 'lucide-react'
import type { DashboardStats } from '@/lib/types'

interface StatsCardsProps {
  stats: DashboardStats
  activeFilter?: string
  onStatClick?: (status: string) => void
}

export function StatsCards({ stats, activeFilter, onStatClick }: StatsCardsProps) {
  const cards = [
    {
      filter: 'all',
      label: '전체',
      value: stats.total,
      icon: Package,
      bg: 'bg-gradient-to-br from-blue-50 to-blue-100/50',
      activeBg: 'bg-gradient-to-br from-blue-100 to-blue-200/50 ring-2 ring-blue-300 shadow-md',
      text: 'text-blue-700',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-500',
    },
    {
      filter: 'expiring_soon',
      label: '임박',
      value: stats.expiring_soon,
      icon: AlertTriangle,
      bg: 'bg-gradient-to-br from-amber-50 to-amber-100/50',
      activeBg: 'bg-gradient-to-br from-amber-100 to-amber-200/50 ring-2 ring-amber-300 shadow-md',
      text: 'text-amber-700',
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-500',
    },
    {
      filter: 'expired',
      label: '만료',
      value: stats.expired,
      icon: XCircle,
      bg: 'bg-gradient-to-br from-red-50 to-red-100/50',
      activeBg: 'bg-gradient-to-br from-red-100 to-red-200/50 ring-2 ring-red-300 shadow-md',
      text: 'text-red-700',
      iconBg: 'bg-red-100',
      iconColor: 'text-red-500',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map(({ filter, label, value, icon: Icon, bg, activeBg, text, iconBg, iconColor }) => {
        const isActive = activeFilter === filter
        return (
          <button
            key={label}
            onClick={() => onStatClick?.(filter)}
            className={`rounded-2xl p-3.5 text-left transition-all duration-200 active:scale-[0.97] ${
              isActive ? activeBg : bg
            }`}
          >
            <div className={`size-7 rounded-lg flex items-center justify-center mb-2 ${iconBg}`}>
              <Icon className={`size-3.5 ${iconColor}`} />
            </div>
            <div className={`text-2xl font-bold ${text}`}>{value}</div>
            <div className={`text-xs ${text} opacity-70 mt-0.5`}>{label}</div>
          </button>
        )
      })}
    </div>
  )
}
