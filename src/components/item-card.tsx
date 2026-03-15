'use client'

import { Badge } from '@/components/ui/badge'
import type { FridgeItem, ItemStatus } from '@/lib/types'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'
import Link from 'next/link'

const CATEGORY_ICONS: Record<string, string> = {
  '육류': '🥩', '해산물': '🐟', '채소': '🥬', '과일': '🍎',
  '유제품': '🥛', '냉동': '🧊', '양념': '🧂', '음료': '🥤', '기타': '📦',
}

const STATUS_STYLES: Record<ItemStatus, string> = {
  fresh: 'bg-green-100 text-green-700',
  expiring_soon: 'bg-orange-100 text-orange-700',
  expired: 'bg-red-100 text-red-700',
  consumed: 'bg-gray-100 text-gray-500',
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
  const icon = CATEGORY_ICONS[item.category] || '📦'

  const dDayText = item.consumed_at
    ? '소비완료'
    : daysLeft < 0
    ? `D+${Math.abs(daysLeft)}`
    : daysLeft === 0
    ? 'D-Day'
    : `D-${daysLeft}`

  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-white border-b border-gray-100">
      <span className="text-2xl">{icon}</span>

      <Link href={`/items/${item.id}`} className="flex-1 min-w-0">
        <div className="font-medium text-gray-900 truncate">{item.name}</div>
        <div className="text-xs text-gray-500">
          {item.quantity}{item.unit} · {item.storage_type}
        </div>
      </Link>

      <div className="flex flex-col items-end gap-1">
        <Badge variant="outline" className={STATUS_STYLES[status]}>
          {dDayText}
        </Badge>
        {status !== 'consumed' && onConsume && (
          <button
            onClick={() => onConsume(item.id)}
            className="text-xs text-gray-400 hover:text-emerald-600"
          >
            다 먹었어요
          </button>
        )}
      </div>
    </div>
  )
}
