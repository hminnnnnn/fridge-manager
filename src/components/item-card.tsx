'use client'

import { Badge } from '@/components/ui/badge'
import type { FridgeItem, ItemStatus } from '@/lib/types'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'
import {
  Beef,
  Fish,
  Carrot,
  Apple,
  Milk,
  Snowflake,
  Flame,
  GlassWater,
  Package,
  CircleCheckBig,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  '육류': Beef,
  '해산물': Fish,
  '채소': Carrot,
  '과일': Apple,
  '유제품': Milk,
  '냉동': Snowflake,
  '양념': Flame,
  '음료': GlassWater,
  '기타': Package,
}

const CATEGORY_COLORS: Record<string, string> = {
  '육류': 'bg-red-50 text-red-500',
  '해산물': 'bg-cyan-50 text-cyan-500',
  '채소': 'bg-green-50 text-green-500',
  '과일': 'bg-orange-50 text-orange-500',
  '유제품': 'bg-sky-50 text-sky-500',
  '냉동': 'bg-indigo-50 text-indigo-500',
  '양념': 'bg-amber-50 text-amber-500',
  '음료': 'bg-purple-50 text-purple-500',
  '기타': 'bg-gray-50 text-gray-500',
}

const STATUS_STYLES: Record<ItemStatus, string> = {
  fresh: 'bg-emerald-100 text-emerald-700 border-0',
  expiring_soon: 'bg-gradient-to-r from-amber-400 to-amber-500 text-white border-0',
  expired: 'bg-gradient-to-r from-red-500 to-red-600 text-white border-0',
  consumed: 'bg-gray-100 text-gray-500 border-0',
}

interface ItemCardProps {
  item: FridgeItem
  onConsume?: (id: string) => void
  onEdit?: (item: FridgeItem) => void
}

export function ItemCard({ item, onConsume, onEdit }: ItemCardProps) {
  const status = calculateStatus(item.expiry_date, item.consumed_at)
  const daysLeft = calculateDaysUntilExpiry(item.expiry_date)
  const Icon = CATEGORY_ICONS[item.category] || Package
  const iconColors = CATEGORY_COLORS[item.category] || 'bg-gray-50 text-gray-500'

  const dDayText = item.consumed_at
    ? '소비완료'
    : daysLeft < 0
    ? `D+${Math.abs(daysLeft)}`
    : daysLeft === 0
    ? 'D-Day'
    : `D-${daysLeft}`

  const isConsumed = status === 'consumed'

  return (
    <div className="flex items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/80 transition-all border-b border-gray-100 last:border-b-0">
      {/* 소비 체크 버튼 - 좌측 */}
      {!isConsumed && onConsume ? (
        <button
          onClick={(e) => { e.stopPropagation(); onConsume(item.id) }}
          className="flex-shrink-0 size-7 rounded-full border-2 border-gray-300 hover:border-emerald-500 hover:bg-emerald-50 flex items-center justify-center transition-all active:scale-90 group"
          title="소비 완료"
        >
          <CircleCheckBig className="size-4 text-gray-300 group-hover:text-emerald-500 transition-colors" />
        </button>
      ) : (
        <div className="flex-shrink-0 size-7 rounded-full bg-gray-100 flex items-center justify-center">
          <CircleCheckBig className="size-4 text-gray-400" />
        </div>
      )}

      {/* 카테고리 아이콘 */}
      <div className={`flex-shrink-0 size-10 rounded-xl flex items-center justify-center ${iconColors}`}>
        <Icon className="size-5" />
      </div>

      {/* 아이템 정보 - 클릭 시 드로어 열기 */}
      <button
        onClick={() => onEdit?.(item)}
        className="flex-1 min-w-0 text-left"
      >
        <div className={`font-medium truncate ${isConsumed ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
          {item.name}
        </div>
        <div className="text-xs text-gray-400 mt-0.5">
          {item.quantity}{item.unit} · {item.storage_type}
        </div>
      </button>

      {/* D-day 뱃지 */}
      <Badge variant="outline" className={`text-[11px] font-semibold shrink-0 ${STATUS_STYLES[status]}`}>
        {dDayText}
      </Badge>
    </div>
  )
}
