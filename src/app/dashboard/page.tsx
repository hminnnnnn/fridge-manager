// src/app/dashboard/page.tsx
'use client'

import { useState } from 'react'
import { BottomNav } from '@/components/bottom-nav'
import { StatsCards } from '@/components/stats-cards'
import { ExpiryBanner } from '@/components/expiry-banner'
import { ItemCard } from '@/components/item-card'
import { FilterTabs } from '@/components/filter-tabs'
import { useItems, useStats } from '@/hooks/use-items'
import Link from 'next/link'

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

  return (
    <div className="pb-20">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-gray-900">🧊 내 냉장고</h1>
          <Link href="/items/new" className="text-sm text-emerald-600 font-medium">
            + 직접 추가
          </Link>
        </div>
        <StatsCards stats={stats} />
      </div>

      <div className="px-4 mb-4">
        <ExpiryBanner expiringCount={stats.expiring_soon} expiredCount={stats.expired} />
      </div>

      <div className="px-4 space-y-2 mb-4">
        <FilterTabs options={STATUS_FILTERS} selected={statusFilter} onChange={setStatusFilter} />
        <FilterTabs options={STORAGE_FILTERS} selected={storageFilter} onChange={setStorageFilter} />
      </div>

      <div>
        {loading ? (
          <div className="text-center py-12 text-gray-400">로딩 중...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-400 mb-2">냉장고가 비어있어요</p>
            <Link href="/scan" className="text-emerald-600 text-sm font-medium">
              스크린샷으로 채우기 →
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
