'use client'

import { useState } from 'react'
import { BottomNav } from '@/components/bottom-nav'
import { StatsCards } from '@/components/stats-cards'
import { ExpiryBanner } from '@/components/expiry-banner'
import { ItemCard } from '@/components/item-card'
import { FilterTabs } from '@/components/filter-tabs'
import { useItems, useStats } from '@/hooks/use-items'
import Link from 'next/link'
import { Plus, ScanLine, Loader2, Refrigerator } from 'lucide-react'

const STATUS_FILTERS = [
  { value: 'all', label: '전체' },
  { value: 'expiring_soon', label: '임박' },
  { value: 'expired', label: '만료' },
  { value: 'fresh', label: '신선' },
]

const STORAGE_FILTERS = [
  { value: 'all', label: '전체' },
  { value: '냉장', label: '냉장' },
  { value: '냉동', label: '냉동' },
  { value: '실온', label: '실온' },
]

export default function DashboardPage() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [storageFilter, setStorageFilter] = useState('all')

  const params: Record<string, string> = {}
  if (statusFilter !== 'all') params.status = statusFilter
  if (storageFilter !== 'all') params.storage_type = storageFilter

  const { items, loading, refetch } = useItems(params)
  const { stats } = useStats()

  const handleConsume = async (id: string) => {
    const res = await fetch(`/api/items/${id}/consume`, { method: 'PATCH' })
    if (res.ok) refetch()
  }

  // 통계 카드 클릭 → 상태 필터 전환
  const handleStatClick = (status: string) => {
    setStatusFilter(prev => prev === status ? 'all' : status)
  }

  return (
    <div className="pb-20 bg-gray-50/50 min-h-screen">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="size-9 bg-emerald-100 rounded-xl flex items-center justify-center">
              <Refrigerator className="size-5 text-emerald-600" />
            </div>
            <h1 className="text-xl font-bold text-gray-900">내 냉장고</h1>
          </div>
          <Link
            href="/items/new"
            className="flex items-center gap-1 text-sm text-emerald-600 font-medium bg-emerald-50 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors"
          >
            <Plus className="size-4" />
            직접 추가
          </Link>
        </div>
        <StatsCards
          stats={stats}
          activeFilter={statusFilter}
          onStatClick={handleStatClick}
        />
      </div>

      <div className="px-4 mb-4">
        <ExpiryBanner expiringCount={stats.expiring_soon} expiredCount={stats.expired} />
      </div>

      <div className="px-4 space-y-2.5 mb-4">
        <div>
          <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1 block">상태</span>
          <FilterTabs options={STATUS_FILTERS} selected={statusFilter} onChange={setStatusFilter} />
        </div>
        <div>
          <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1 block">보관</span>
          <FilterTabs options={STORAGE_FILTERS} selected={storageFilter} onChange={setStorageFilter} />
        </div>
      </div>

      <div className="mx-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Loader2 className="size-6 animate-spin mb-2" />
            <span className="text-sm">불러오는 중...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="size-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-3">
              <Refrigerator className="size-6 text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm mb-3">냉장고가 비어있어요</p>
            <Link
              href="/scan"
              className="inline-flex items-center gap-1.5 text-emerald-600 text-sm font-medium bg-emerald-50 px-4 py-2 rounded-full hover:bg-emerald-100 transition-colors"
            >
              <ScanLine className="size-4" />
              스크린샷으로 채우기
            </Link>
          </div>
        ) : (
          items.map(item => (
            <ItemCard key={item.id} item={item} onConsume={handleConsume} />
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
