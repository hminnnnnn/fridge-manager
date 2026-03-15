import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { calculateStatus, calculateDaysUntilExpiry } from '@/lib/status'

describe('calculateDaysUntilExpiry', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-03-15')) })
  afterEach(() => { vi.useRealTimers() })
  it('returns positive days for future date', () => { expect(calculateDaysUntilExpiry('2026-03-20')).toBe(5) })
  it('returns 0 for today', () => { expect(calculateDaysUntilExpiry('2026-03-15')).toBe(0) })
  it('returns negative for past date', () => { expect(calculateDaysUntilExpiry('2026-03-10')).toBe(-5) })
})

describe('calculateStatus', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date('2026-03-15')) })
  afterEach(() => { vi.useRealTimers() })
  it('returns consumed when consumed_at is set', () => { expect(calculateStatus('2026-03-20', '2026-03-14T10:00:00Z')).toBe('consumed') })
  it('returns expired when expiry_date < today', () => { expect(calculateStatus('2026-03-14', null)).toBe('expired') })
  it('returns expiring_soon when expiry_date within 3 days', () => { expect(calculateStatus('2026-03-17', null)).toBe('expiring_soon') })
  it('returns expiring_soon for today (0 days)', () => { expect(calculateStatus('2026-03-15', null)).toBe('expiring_soon') })
  it('returns fresh when expiry_date > 3 days away', () => { expect(calculateStatus('2026-03-25', null)).toBe('fresh') })
})
