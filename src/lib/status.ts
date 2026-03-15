import type { ItemStatus } from './types'

export function calculateDaysUntilExpiry(expiryDate: string): number {
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate); expiry.setHours(0, 0, 0, 0)
  return Math.round((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

export function calculateStatus(expiryDate: string, consumedAt: string | null): ItemStatus {
  if (consumedAt !== null) return 'consumed'
  const days = calculateDaysUntilExpiry(expiryDate)
  if (days < 0) return 'expired'
  if (days <= 3) return 'expiring_soon'
  return 'fresh'
}
