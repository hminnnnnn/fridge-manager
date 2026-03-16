# UI 리디자인 + 대시보드 강화 Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 전체 앱 UI를 A+B 하이브리드 스타일로 통일하고, 대시보드를 관리 현황 중심으로 강화한다.

**Architecture:** 클라이언트 사이드에서 `calculateStatus()`로 `FridgeItemWithStatus[]` 생성 후 대시보드 히어로 + 임박순 정렬에 활용. 기존 API/DB 변경 없이 컴포넌트 레이어에서만 개선.

**Tech Stack:** Next.js 16, React, TailwindCSS v4, shadcn/ui, Lucide React

**Spec:** `docs/superpowers/specs/2026-03-16-ui-redesign-dashboard-design.md`

---

## File Structure

### New Files
| File | Responsibility |
|------|---------------|
| `src/components/dashboard-hero.tsx` | 대시보드 히어로 카드 (관리 상태 요약 + CTA) |
| `src/components/skeleton.tsx` | 재사용 스켈레톤 유틸리티 컴포넌트 |

### Modified Files
| File | Changes |
|------|---------|
| `src/app/dashboard/page.tsx` | 히어로 통합, FridgeItemWithStatus 계산, 임박순 정렬, 스켈레톤 로딩 |
| `src/components/stats-cards.tsx` | 그라데이션 배경, 활성 상태 ring, scale 트랜지션 |
| `src/components/item-card.tsx` | D-day 뱃지 그라데이션, 호버 효과 |
| `src/components/recipe-card.tsx` | 카드 스타일 통일 |
| `src/components/saved-recipe-list.tsx` | 카드 스타일 통일 |
| `src/components/scan-uploader.tsx` | 카드/버튼 스타일 통일 |
| `src/app/page.tsx` | 로그인 로고 강화 |
| `src/app/items/new/page.tsx` | 폼 select 스타일 통일 |
| `src/app/items/[id]/page.tsx` | 폼 select 스타일 통일 |
| `src/app/settings/page.tsx` | 카드 스타일 통일 |

### Deleted Files
| File | Reason |
|------|--------|
| `src/components/expiry-banner.tsx` | DashboardHero로 대체 |

---

## Chunk 1: 핵심 대시보드 개편

### Task 1: Skeleton 유틸리티 컴포넌트

**Files:**
- Create: `src/components/skeleton.tsx`

- [ ] **Step 1: Create skeleton component**

```tsx
// src/components/skeleton.tsx
import { cn } from '@/lib/utils'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-gray-200', className)} />
}
```

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit src/components/skeleton.tsx 2>&1 | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/components/skeleton.tsx
git commit -m "feat: add Skeleton utility component"
```

---

### Task 2: DashboardHero 컴포넌트

**Files:**
- Create: `src/components/dashboard-hero.tsx`

- [ ] **Step 1: Create DashboardHero component**

```tsx
// src/components/dashboard-hero.tsx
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
      <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="size-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Plus className="size-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">냉장고에 식품을 등록해보세요</p>
            <p className="text-sm text-gray-500 mt-0.5">스캔 또는 직접 추가로 시작할 수 있어요</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <Link
            href="/scan"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <ScanLine className="size-4" />
            스캔하기
          </Link>
          <Link
            href="/items/new"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <Plus className="size-4" />
            직접 추가
          </Link>
        </div>
      </div>
    )
  }

  // 임박/만료 있음
  if (urgentCount > 0) {
    return (
      <div className="bg-gradient-to-br from-amber-50 to-white border border-amber-100 rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="size-10 bg-amber-100 rounded-xl flex items-center justify-center">
            <AlertTriangle className="size-5 text-amber-600" />
          </div>
          <div>
            <p className="text-lg font-bold text-gray-900">
              확인이 필요한 식품 {urgentCount}건
            </p>
            <p className="text-sm text-gray-500 mt-0.5">
              만료 {stats.expired}건 · 임박 {stats.expiring_soon}건
            </p>
          </div>
        </div>

        {expiringItems.length > 0 && (
          <div className="space-y-2 mt-3">
            {expiringItems.slice(0, 3).map(item => {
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
                  className="flex items-center justify-between bg-white/80 rounded-xl px-3.5 py-2.5 border border-gray-100"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-sm font-medium text-gray-900 truncate">{item.name}</span>
                    <Badge className={`text-[11px] font-semibold shrink-0 ${badgeStyle}`}>
                      {dDayText}
                    </Badge>
                  </div>
                  <button
                    onClick={() => onConsume(item.id)}
                    className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full transition-colors shrink-0 ml-2"
                  >
                    <Check className="size-3 stroke-[2.5]" />
                    소비
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {urgentCount > 3 && (
          <button
            onClick={onFilterExpiring}
            className="flex items-center gap-1 text-sm text-amber-700 font-medium mt-3 hover:text-amber-800 transition-colors"
          >
            전체 {urgentCount}건 보기
            <ChevronRight className="size-4" />
          </button>
        )}
      </div>
    )
  }

  // 모두 신선
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-2xl p-5">
      <div className="flex items-center gap-3">
        <div className="size-10 bg-emerald-100 rounded-xl flex items-center justify-center">
          <ShieldCheck className="size-5 text-emerald-600" />
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">모든 식품이 신선해요</p>
          {nearestExpiring && (
            <p className="text-sm text-gray-500 mt-0.5">
              가장 빠른 만료: {nearestExpiring.name} D-{nearestExpiring.days_until_expiry}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit 2>&1 | head -10`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/components/dashboard-hero.tsx
git commit -m "feat: add DashboardHero component with 3-state display"
```

---

### Task 3: Dashboard 페이지 리와이어링

**Files:**
- Modify: `src/app/dashboard/page.tsx`
- Delete: `src/components/expiry-banner.tsx`

- [ ] **Step 1: Rewrite dashboard page**

Replace the entire `src/app/dashboard/page.tsx` with:

```tsx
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

const STATUS_ORDER = { expired: 0, expiring_soon: 1, fresh: 2, consumed: 3 }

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
      const orderDiff = STATUS_ORDER[a.status] - STATUS_ORDER[b.status]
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
```

- [ ] **Step 2: Delete expiry-banner.tsx**

```bash
rm src/components/expiry-banner.tsx
```

- [ ] **Step 3: Verify app compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npm run build 2>&1 | tail -20`
Expected: Build succeeds

- [ ] **Step 4: Commit**

```bash
git add src/app/dashboard/page.tsx
git rm src/components/expiry-banner.tsx
git commit -m "feat: replace ExpiryBanner with DashboardHero, add skeleton loading and sorting"
```

---

## Chunk 2: 비주얼 통일

### Task 4: StatsCards 비주얼 업그레이드

**Files:**
- Modify: `src/components/stats-cards.tsx`

- [ ] **Step 1: Update stats card styles**

Replace the entire `src/components/stats-cards.tsx` with:

```tsx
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
```

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit 2>&1 | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/components/stats-cards.tsx
git commit -m "style: upgrade StatsCards with gradient bg and icon backgrounds"
```

---

### Task 5: ItemCard D-day 뱃지 그라데이션 + 호버

**Files:**
- Modify: `src/components/item-card.tsx`

- [ ] **Step 1: Update STATUS_STYLES and card wrapper**

In `src/components/item-card.tsx`, replace `STATUS_STYLES` constant:

```tsx
// Old
const STATUS_STYLES: Record<ItemStatus, string> = {
  fresh: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  expiring_soon: 'bg-amber-50 text-amber-700 border-amber-200',
  expired: 'bg-red-50 text-red-700 border-red-200',
  consumed: 'bg-gray-50 text-gray-500 border-gray-200',
}

// New
const STATUS_STYLES: Record<ItemStatus, string> = {
  fresh: 'bg-emerald-100 text-emerald-700 border-0',
  expiring_soon: 'bg-gradient-to-r from-amber-400 to-amber-500 text-white border-0',
  expired: 'bg-gradient-to-r from-red-500 to-red-600 text-white border-0',
  consumed: 'bg-gray-100 text-gray-500 border-0',
}
```

Also update the card wrapper div's className from:
```tsx
<div className="flex items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/50 transition-colors border-b border-gray-100 last:border-b-0">
```
to:
```tsx
<div className="flex items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/80 hover:shadow-sm transition-all border-b border-gray-100 last:border-b-0">
```

And update the Badge to remove `border` class:
```tsx
// Old
<Badge variant="outline" className={`text-[11px] font-semibold border ${STATUS_STYLES[status]}`}>

// New
<Badge variant="outline" className={`text-[11px] font-semibold ${STATUS_STYLES[status]}`}>
```

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit 2>&1 | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/components/item-card.tsx
git commit -m "style: add gradient D-day badges and hover effect to ItemCard"
```

---

### Task 6: 로그인 페이지 로고 강화

**Files:**
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Update login page logo section**

In `src/app/page.tsx`, replace the logo section:

```tsx
// Old
<div className="mx-auto size-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-5">
  <Refrigerator className="size-8 text-emerald-600" />
</div>

// New
<div className="mx-auto size-20 bg-gradient-to-br from-emerald-100 to-emerald-200/50 rounded-3xl flex items-center justify-center mb-5 shadow-sm">
  <Refrigerator className="size-10 text-emerald-600" />
</div>
```

- [ ] **Step 2: Commit**

```bash
git add src/app/page.tsx
git commit -m "style: enlarge login page logo with gradient background"
```

---

### Task 7: 폼 select 스타일 통일

**Files:**
- Modify: `src/app/items/new/page.tsx`
- Modify: `src/app/items/[id]/page.tsx`

- [ ] **Step 1: Define unified select class**

The current select styling is:
```
className="w-full h-10 border border-input rounded-lg px-2.5 bg-transparent text-sm"
```

Update to unified style with focus ring (matching Input component):
```
className="w-full h-10 border border-input rounded-lg px-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300 transition-colors"
```

Apply this to ALL `<select>` elements in:
- `src/app/items/new/page.tsx` (3 selects: unit, category, storage_type)
- `src/app/items/[id]/page.tsx` (same 3 selects if present)

- [ ] **Step 2: Verify it compiles**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx tsc --noEmit 2>&1 | head -5`
Expected: No errors

- [ ] **Step 3: Commit**

```bash
git add src/app/items/new/page.tsx src/app/items/\[id\]/page.tsx
git commit -m "style: unify form select styling with focus ring"
```

---

### Task 8: 설정 페이지 카드 스타일 통일

**Files:**
- Modify: `src/app/settings/page.tsx`

- [ ] **Step 1: Read current settings page and add hover transitions**

Add `hover:shadow-md transition-shadow` to Card components in settings page. The specific changes depend on current implementation — add transition classes to any Card wrapper.

- [ ] **Step 2: Commit**

```bash
git add src/app/settings/page.tsx
git commit -m "style: add hover transitions to settings page cards"
```

---

### Task 9: 최종 빌드 확인

- [ ] **Step 1: Run full build**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npm run build 2>&1 | tail -20`
Expected: Build succeeds with no errors

- [ ] **Step 2: Run tests**

Run: `cd /Users/hminn/claude_projects/fridge-manager && npx vitest run 2>&1 | tail -20`
Expected: All tests pass

- [ ] **Step 3: Final commit if any fixes needed**

```bash
git add -A && git commit -m "chore: final build verification for UI redesign"
```
