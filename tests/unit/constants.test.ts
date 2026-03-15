import { describe, it, expect } from 'vitest'
import { getDefaultExpiryDays, CATEGORIES, STORAGE_TYPES, UNITS } from '@/lib/constants'

describe('getDefaultExpiryDays', () => {
  it('returns 7 for 육류/냉장', () => {
    expect(getDefaultExpiryDays('육류', '냉장')).toBe(7)
  })
  it('returns 90 for 육류/냉동', () => {
    expect(getDefaultExpiryDays('육류', '냉동')).toBe(90)
  })
  it('returns 3 for 해산물/냉장', () => {
    expect(getDefaultExpiryDays('해산물', '냉장')).toBe(3)
  })
  it('returns 7 (default) for unknown combo', () => {
    expect(getDefaultExpiryDays('기타', '실온')).toBe(7)
  })
})

describe('enums', () => {
  it('CATEGORIES has 9 values', () => { expect(CATEGORIES).toHaveLength(9) })
  it('STORAGE_TYPES has 3 values', () => { expect(STORAGE_TYPES).toHaveLength(3) })
  it('UNITS has 8 values', () => { expect(UNITS).toHaveLength(8) })
})
