import type { Category, StorageType } from './types'

export const CATEGORIES: Category[] = ['육류', '해산물', '채소', '과일', '유제품', '냉동', '양념', '음료', '기타']
export const STORAGE_TYPES: StorageType[] = ['냉장', '냉동', '실온']
export const UNITS = ['개', 'g', 'ml', '팩', '봉', '병', '캔', '박스'] as const

const EXPIRY_DEFAULTS: Record<string, number> = {
  '육류_냉장': 7, '육류_냉동': 90, '해산물_냉장': 3, '해산물_냉동': 60,
  '채소_냉장': 5, '과일_냉장': 7, '유제품_냉장': 14, '냉동_냉동': 180,
  '양념_실온': 365, '음료_냉장': 30,
}
const DEFAULT_EXPIRY_DAYS = 7

export function getDefaultExpiryDays(category: Category, storageType: StorageType): number {
  return EXPIRY_DEFAULTS[`${category}_${storageType}`] ?? DEFAULT_EXPIRY_DAYS
}
