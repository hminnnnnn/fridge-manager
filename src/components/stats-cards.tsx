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
      bg: 'bg-blue-50',
      activeBg: 'bg-blue-100 ring-2 ring-blue-300',
      text: 'text-blue-700',
      iconColor: 'text-blue-500',
    },
    {
      filter: 'expiring_soon',
      label: '임박',
      value: stats.expiring_soon,
      icon: AlertTriangle,
      bg: 'bg-amber-50',
      activeBg: 'bg-amber-100 ring-2 ring-amber-300',
      text: 'text-amber-700',
      iconColor: 'text-amber-500',
    },
    {
      filter: 'expired',
      label: '만료',
      value: stats.expired,
      icon: XCircle,
      bg: 'bg-red-50',
      activeBg: 'bg-red-100 ring-2 ring-red-300',
      text: 'text-red-700',
      iconColor: 'text-red-500',
    },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map(({ filter, label, value, icon: Icon, bg, activeBg, text, iconColor }) => {
        const isActive = activeFilter === filter
        return (
          <button
            key={label}
            onClick={() => onStatClick?.(filter)}
            className={`rounded-2xl p-3.5 text-left transition-all active:scale-95 ${
              isActive ? activeBg : bg
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <Icon className={`size-4 ${iconColor}`} />
            </div>
            <div className={`text-2xl font-bold ${text}`}>{value}</div>
            <div className={`text-xs ${text} opacity-70 mt-0.5`}>{label}</div>
          </button>
        )
      })}
    </div>
  )
}
