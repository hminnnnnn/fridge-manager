'use client'

import type { DashboardStats, FridgeItemWithStatus } from '@/lib/types'
import { ShieldCheck, AlertTriangle, Plus, Check, ScanLine, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

interface DashboardHeroProps {
  stats: DashboardStats
  expiringItems: FridgeItemWithStatus[]
  nearestExpiring: FridgeItemWithStatus | null
  onFilterExpiring: () => void
  onConsume: (id: string) => void
}

export function DashboardHero({
  stats,
  expiringItems,
  nearestExpiring,
  onFilterExpiring,
  onConsume,
}: DashboardHeroProps) {
  const totalActive = stats.total
  const urgentCount = stats.expiring_soon + stats.expired

  // 빈 냉장고
  if (totalActive === 0) {
    return (
      <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="size-8 bg-emerald-100 rounded-lg flex items-center justify-center">
            <Plus className="size-4 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-900">냉장고에 식품을 등록해보세요</p>
            <p className="text-xs text-gray-500">스캔 또는 직접 추가로 시작할 수 있어요</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href="/scan"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <ScanLine className="size-3.5" />
            스캔하기
          </Link>
          <Link
            href="/items/new"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-xs font-medium hover:bg-gray-50 transition-colors"
          >
            <Plus className="size-3.5" />
            직접 추가
          </Link>
        </div>
      </div>
    )
  }

  // 임박/만료 있음
  if (urgentCount > 0) {
    return (
      <div className="bg-gradient-to-br from-amber-50 to-white border border-amber-100 rounded-2xl px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="size-7 bg-amber-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="size-3.5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">
                확인 필요 {urgentCount}건
              </p>
              <p className="text-[11px] text-gray-500">
                만료 {stats.expired} · 임박 {stats.expiring_soon}
              </p>
            </div>
          </div>
          {urgentCount > 2 && (
            <button
              onClick={onFilterExpiring}
              className="flex items-center gap-0.5 text-xs text-amber-700 font-medium hover:text-amber-800 transition-colors"
            >
              전체보기
              <ChevronRight className="size-3.5" />
            </button>
          )}
        </div>

        {expiringItems.length > 0 && (
          <div className="space-y-1.5">
            {expiringItems.slice(0, 2).map(item => {
              const dDayText = item.days_until_expiry < 0
                ? `D+${Math.abs(item.days_until_expiry)}`
                : item.days_until_expiry === 0
                ? 'D-Day'
                : `D-${item.days_until_expiry}`

              const badgeStyle = item.status === 'expired'
                ? 'bg-gradient-to-r from-red-500 to-red-600 text-white border-0'
                : 'bg-gradient-to-r from-amber-400 to-amber-500 text-white border-0'

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between bg-white/80 rounded-lg px-3 py-2 border border-gray-100"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-medium text-gray-900 truncate">{item.name}</span>
                    <Badge className={`text-[10px] font-semibold shrink-0 ${badgeStyle}`}>
                      {dDayText}
                    </Badge>
                  </div>
                  <button
                    onClick={() => onConsume(item.id)}
                    className="flex items-center gap-0.5 text-[10px] font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-2 py-0.5 rounded-full transition-colors shrink-0 ml-2"
                  >
                    <Check className="size-2.5 stroke-[2.5]" />
                    소비
                  </button>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // 모두 신선
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-2xl px-4 py-3">
      <div className="flex items-center gap-2.5">
        <div className="size-7 bg-emerald-100 rounded-lg flex items-center justify-center">
          <ShieldCheck className="size-3.5 text-emerald-600" />
        </div>
        <div>
          <p className="text-sm font-bold text-gray-900">모든 식품이 신선해요</p>
          {nearestExpiring && (
            <p className="text-xs text-gray-500">
              가장 빠른 만료: {nearestExpiring.name} D-{nearestExpiring.days_until_expiry}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
