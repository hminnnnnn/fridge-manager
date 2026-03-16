'use client'

import { useState, useMemo } from 'react'
import { BottomNav } from '@/components/bottom-nav'
import { StatsCards } from '@/components/stats-cards'
import { DashboardHero } from '@/components/dashboard-hero'
import { ItemCard } from '@/components/item-card'
import { FilterTabs } from '@/components/filter-tabs'
import { Skeleton } from '@/components/skeleton'
import { useItems, useStats } from '@/hooks/use-items'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'
import type { FridgeItemWithStatus } from '@/lib/types'
import Link from 'next/link'
import { Plus, Refrigerator } from 'lucide-react'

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

const STATUS_ORDER: Record<string, number> = { expired: 0, expiring_soon: 1, fresh: 2, consumed: 3 }

export default function DashboardPage() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [storageFilter, setStorageFilter] = useState('all')

  const params: Record<string, string> = {}
  if (statusFilter !== 'all') params.status = statusFilter
  if (storageFilter !== 'all') params.storage_type = storageFilter

  const { items, loading, refetch } = useItems(params)
  const { stats, loading: statsLoading } = useStats()

  // FridgeItem -> FridgeItemWithStatus 계산
  const itemsWithStatus: FridgeItemWithStatus[] = useMemo(() => {
    return items.map(item => ({
      ...item,
      status: calculateStatus(item.expiry_date, item.consumed_at),
      days_until_expiry: calculateDaysUntilExpiry(item.expiry_date),
    }))
  }, [items])

  // 임박순 정렬
  const sortedItems = useMemo(() => {
    return [...itemsWithStatus].sort((a, b) => {
      const orderDiff = (STATUS_ORDER[a.status] ?? 4) - (STATUS_ORDER[b.status] ?? 4)
      if (orderDiff !== 0) return orderDiff
      return a.days_until_expiry - b.days_until_expiry
    })
  }, [itemsWithStatus])

  // 히어로용 데이터
  const expiringItems = useMemo(() => {
    return itemsWithStatus.filter(i => i.status === 'expiring_soon' || i.status === 'expired')
  }, [itemsWithStatus])

  const nearestExpiring = useMemo(() => {
    const freshItems = itemsWithStatus.filter(i => i.status === 'fresh')
    if (freshItems.length === 0) return null
    return freshItems.reduce((min, item) =>
      item.days_until_expiry < min.days_until_expiry ? item : min
    )
  }, [itemsWithStatus])

  const handleConsume = async (id: string) => {
    const res = await fetch(`/api/items/${id}/consume`, { method: 'PATCH' })
    if (res.ok) refetch()
  }

  const handleFilterExpiring = () => {
    setStatusFilter('expiring_soon')
  }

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

        {statsLoading ? (
          <div className="grid grid-cols-3 gap-3 mb-4">
            <Skeleton className="h-[88px] rounded-2xl" />
            <Skeleton className="h-[88px] rounded-2xl" />
            <Skeleton className="h-[88px] rounded-2xl" />
          </div>
        ) : (
          <StatsCards stats={stats} activeFilter={statusFilter} onStatClick={handleStatClick} />
        )}
      </div>

      <div className="px-4 mb-4">
        {statsLoading ? (
          <Skeleton className="h-24 rounded-2xl" />
        ) : (
          <DashboardHero
            stats={stats}
            expiringItems={expiringItems}
            nearestExpiring={nearestExpiring}
            onFilterExpiring={handleFilterExpiring}
            onConsume={handleConsume}
          />
        )}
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
          <div className="p-4 space-y-3">
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
            <Skeleton className="h-16 rounded-xl" />
          </div>
        ) : sortedItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="size-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-3">
              <Refrigerator className="size-6 text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm">해당하는 식품이 없어요</p>
          </div>
        ) : (
          sortedItems.map(item => (
            <ItemCard key={item.id} item={item} onConsume={handleConsume} />
          ))
        )}
      </div>

      <BottomNav />
    </div>
  )
}
