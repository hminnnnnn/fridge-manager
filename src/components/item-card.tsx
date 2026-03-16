'use client'

import { Badge } from '@/components/ui/badge'
import type { FridgeItem, ItemStatus } from '@/lib/types'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'
import Link from 'next/link'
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
  Check,
  ChevronRight,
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

const STATUS_LABELS: Record<ItemStatus, string> = {
  fresh: '신선', expiring_soon: '임박', expired: '만료', consumed: '소비완료',
}

interface ItemCardProps {
  item: FridgeItem
  onConsume?: (id: string) => void
}

export function ItemCard({ item, onConsume }: ItemCardProps) {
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

  return (
    <div className="flex items-center gap-3 px-4 py-3.5 bg-white hover:bg-gray-50/80 hover:shadow-sm transition-all border-b border-gray-100 last:border-b-0">
      <div className={`flex-shrink-0 size-10 rounded-xl flex items-center justify-center ${iconColors}`}>
        <Icon className="size-5" />
      </div>

      <Link href={`/items/${item.id}`} className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 truncate">{item.name}</div>
        <div className="text-xs text-gray-400 mt-0.5">
          {item.quantity}{item.unit} · {item.storage_type}
        </div>
      </Link>

      <div className="flex flex-col items-end gap-1.5">
        <Badge variant="outline" className={`text-[11px] font-semibold ${STATUS_STYLES[status]}`}>
          {dDayText}
        </Badge>
        {status !== 'consumed' && onConsume && (
          <button
            onClick={() => onConsume(item.id)}
            className="flex items-center gap-1 text-[11px] font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-full transition-colors"
          >
            <Check className="size-3 stroke-[2.5]" />
            소비
          </button>
        )}
      </div>
    </div>
  )
}
