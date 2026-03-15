import type { DashboardStats } from '@/lib/types'

interface StatsCardsProps {
  stats: DashboardStats
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    { label: '전체', value: stats.total, color: 'bg-blue-50 text-blue-700' },
    { label: '임박', value: stats.expiring_soon, color: 'bg-orange-50 text-orange-700' },
    { label: '만료', value: stats.expired, color: 'bg-red-50 text-red-700' },
  ]

  return (
    <div className="grid grid-cols-3 gap-3">
      {cards.map(({ label, value, color }) => (
        <div key={label} className={`rounded-xl p-3 text-center ${color}`}>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs mt-1">{label}</div>
        </div>
      ))}
    </div>
  )
}
