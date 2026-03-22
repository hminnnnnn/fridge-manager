'use client'

import { Package, AlertTriangle, XCircle, Leaf } from 'lucide-react'
import type { DashboardStats } from '@/lib/types'

interface StatsCardsProps {
  stats: DashboardStats
  activeFilter?: string
  onStatClick?: (status: string) => void
}

export function StatsCards({ stats, activeFilter, onStatClick }: StatsCardsProps) {
  const freshCount = stats.total - stats.expiring_soon - stats.expired

  const cards = [
    {
      filter: 'all',
      label: '전체',
      value: stats.total,
      icon: Package,
      bg: 'bg-gradient-to-br from-blue-50 to-blue-100/50',
      hoverBg: 'hover:from-blue-100/80 hover:to-blue-200/40',
      activeBg: 'bg-gradient-to-br from-blue-100 to-blue-200/50 ring-2 ring-blue-300 shadow-md',
      text: 'text-blue-700',
      iconColor: 'text-blue-400',
    },
    {
      filter: 'fresh',
      label: '신선',
      value: freshCount,
      icon: Leaf,
      bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100/50',
      hoverBg: 'hover:from-emerald-100/80 hover:to-emerald-200/40',
      activeBg: 'bg-gradient-to-br from-emerald-100 to-emerald-200/50 ring-2 ring-emerald-300 shadow-md',
      text: 'text-emerald-700',
      iconColor: 'text-emerald-400',
    },
    {
      filter: 'expiring_soon',
      label: '임박',
      value: stats.expiring_soon,
      icon: AlertTriangle,
      bg: 'bg-gradient-to-br from-amber-50 to-amber-100/50',
      hoverBg: 'hover:from-amber-100/80 hover:to-amber-200/40',
      activeBg: 'bg-gradient-to-br from-amber-100 to-amber-200/50 ring-2 ring-amber-300 shadow-md',
      text: 'text-amber-700',
      iconColor: 'text-amber-400',
    },
    {
      filter: 'expired',
      label: '만료',
      value: stats.expired,
      icon: XCircle,
      bg: 'bg-gradient-to-br from-red-50 to-red-100/50',
      hoverBg: 'hover:from-red-100/80 hover:to-red-200/40',
      activeBg: 'bg-gradient-to-br from-red-100 to-red-200/50 ring-2 ring-red-300 shadow-md',
      text: 'text-red-700',
      iconColor: 'text-red-400',
    },
  ]

  return (
    <div className="grid grid-cols-4 gap-1.5">
      {cards.map(({ filter, label, value, icon: Icon, bg, hoverBg, activeBg, text, iconColor }) => {
        const isActive = activeFilter === filter
        return (
          <button
            key={filter}
            onClick={() => onStatClick?.(filter)}
            className={`rounded-xl px-2.5 py-2 text-left transition-all duration-200 active:scale-[0.97] cursor-pointer ${
              isActive ? activeBg : `${bg} ${hoverBg}`
            }`}
          >
            <div className="flex items-center gap-1">
              <Icon className={`size-3 ${iconColor}`} />
              <span className={`text-[10px] ${text} opacity-70`}>{label}</span>
            </div>
            <div className={`text-lg font-bold ${text} mt-0.5`}>{value}</div>
          </button>
        )
      })}
    </div>
  )
}
