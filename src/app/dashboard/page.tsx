'use client'

import { useState, useMemo } from 'react'
import { BottomNav } from '@/components/bottom-nav'
import { StatsCards } from '@/components/stats-cards'
import { DashboardHero } from '@/components/dashboard-hero'
import { ItemCard } from '@/components/item-card'
import { ItemEditDrawer } from '@/components/item-edit-drawer'
import { FilterTabs } from '@/components/filter-tabs'
import { Skeleton } from '@/components/skeleton'
import { useItems, useStats } from '@/hooks/use-items'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'
import type { FridgeItem, FridgeItemWithStatus } from '@/lib/types'
import Link from 'next/link'
import { Plus, Refrigerator, Thermometer, Snowflake, Sun } from 'lucide-react'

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

const STORAGE_ICONS: Record<string, { icon: typeof Thermometer; color: string }> = {
  '냉장': { icon: Thermometer, color: 'text-blue-500' },
  '냉동': { icon: Snowflake, color: 'text-indigo-500' },
  '실온': { icon: Sun, color: 'text-amber-500' },
}

const STORAGE_ORDER = ['냉장', '냉동', '실온']

export default function DashboardPage() {
  const [statusFilter, setStatusFilter] = useState('all')
  const [storageFilter, setStorageFilter] = useState('all')
  const [editingItem, setEditingItem] = useState<FridgeItem | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const params: Record<string, string> = {}
  if (statusFilter !== 'all') params.status = statusFilter
  if (storageFilter !== 'all') params.storage_type = storageFilter

  const { items, loading, refetch } = useItems(params)
  const { stats, loading: statsLoading, refetch: refetchStats } = useStats()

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

  // 보관 타입별 그룹핑
  const groupedByStorage = useMemo(() => {
    const groups: Record<string, FridgeItemWithStatus[]> = {}
    for (const st of STORAGE_ORDER) {
      const filtered = sortedItems.filter(i => i.storage_type === st)
      if (filtered.length > 0) groups[st] = filtered
    }
    return groups
  }, [sortedItems])

  // 보관 필터가 특정 값이면 그룹핑 X, 전체일 때만 그룹핑
  const showGrouped = storageFilter === 'all' && sortedItems.length > 0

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
    if (res.ok) {
      refetch()
      refetchStats()
    }
  }

  const handleEdit = (item: FridgeItem) => {
    setEditingItem(item)
    setDrawerOpen(true)
  }

  const handleSaved = () => {
    refetch()
    refetchStats()
  }

  const handleFilterExpiring = () => {
    setStatusFilter('expiring_soon')
  }

  const handleStatClick = (status: string) => {
    setStatusFilter(prev => prev === status ? 'all' : status)
  }

  const renderItemList = (items: FridgeItemWithStatus[]) => (
    items.map(item => (
      <ItemCard key={item.id} item={item} onConsume={handleConsume} onEdit={handleEdit} />
    ))
  )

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

      {loading ? (
        <div className="mx-4 bg-white rounded-2xl shadow-sm border border-gray-100 p-4 space-y-3">
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
          <Skeleton className="h-16 rounded-xl" />
        </div>
      ) : sortedItems.length === 0 ? (
        <div className="mx-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex flex-col items-center justify-center py-16">
            <div className="size-12 bg-gray-100 rounded-2xl flex items-center justify-center mb-3">
              <Refrigerator className="size-6 text-gray-300" />
            </div>
            <p className="text-gray-400 text-sm">해당하는 식품이 없어요</p>
          </div>
        </div>
      ) : showGrouped ? (
        // 보관 타입별 그룹핑
        <div className="mx-4 space-y-3">
          {Object.entries(groupedByStorage).map(([storageType, groupItems]) => {
            const storageInfo = STORAGE_ICONS[storageType]
            const StorageIcon = storageInfo?.icon || Thermometer
            const iconColor = storageInfo?.color || 'text-gray-500'
            return (
              <div key={storageType} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50/80 border-b border-gray-100">
                  <StorageIcon className={`size-4 ${iconColor}`} />
                  <span className="text-sm font-semibold text-gray-700">{storageType}</span>
                  <span className="text-xs text-gray-400 ml-auto">{groupItems.length}개</span>
                </div>
                {renderItemList(groupItems)}
              </div>
            )
          })}
        </div>
      ) : (
        // 특정 보관 타입 필터 시 플랫 리스트
        <div className="mx-4 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {renderItemList(sortedItems)}
        </div>
      )}

      <ItemEditDrawer
        item={editingItem}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        onSaved={handleSaved}
      />

      <BottomNav />
    </div>
  )
}
