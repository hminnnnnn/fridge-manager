import { describe, it, expect } from 'vitest'
import { buildRecipePrompt, parseRecipeResponse, enrichRecipeIngredients } from '../recipe'
import type { FridgeItem } from '../types'

const mockItems: FridgeItem[] = [
  {
    id: '1', user_id: 'u1', name: '삼겹살', category: '육류',
    quantity: 1, unit: '팩', purchase_date: '2026-03-14',
    expiry_date: '2026-03-17', storage_type: '냉장',
    memo: null, consumed_at: null, scan_id: null,
    created_at: '2026-03-14', updated_at: '2026-03-14'
  },
  {
    id: '2', user_id: 'u1', name: '계란', category: '유제품',
    quantity: 10, unit: '개', purchase_date: '2026-03-10',
    expiry_date: '2026-03-30', storage_type: '냉장',
    memo: null, consumed_at: null, scan_id: null,
    created_at: '2026-03-10', updated_at: '2026-03-10'
  },
]

describe('buildRecipePrompt', () => {
  it('should categorize items by expiry status', () => {
    const prompt = buildRecipePrompt(mockItems)
    expect(prompt).toContain('냉장고 재료')
    expect(prompt).toContain('삼겹살')
    expect(prompt).toContain('계란')
    expect(prompt).toContain('JSON')
  })
})

describe('parseRecipeResponse', () => {
  it('should parse valid JSON response', () => {
    const json = JSON.stringify({
      recipes: [{
        title: '삼겹살 볶음',
        difficulty: '쉬움',
        cook_time: '15분',
        description: '간단한 볶음',
        ingredients: [{ name: '삼겹살', amount: '300g' }],
        steps: ['볶는다']
      }]
    })
    const result = parseRecipeResponse(json)
    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('삼겹살 볶음')
  })

  it('should parse JSON from code block', () => {
    const text = '```json\n{"recipes":[{"title":"테스트","difficulty":"보통","cook_time":"10분","description":"설명","ingredients":[],"steps":["1"]}]}\n```'
    const result = parseRecipeResponse(text)
    expect(result).toHaveLength(1)
  })

  it('should throw on invalid response', () => {
    expect(() => parseRecipeResponse('invalid')).toThrow()
  })
})

describe('enrichRecipeIngredients', () => {
  it('should mark fridge items as from_fridge', () => {
    const ingredients = [
      { name: '삼겹살', amount: '300g' },
      { name: '간장', amount: '2큰술' },
    ]
    const result = enrichRecipeIngredients(ingredients, mockItems)
    expect(result[0].from_fridge).toBe(true)
    expect(result[1].from_fridge).toBe(false)
  })

  it('should mark expiring items', () => {
    const ingredients = [
      { name: '삼겹살', amount: '300g' },
      { name: '계란', amount: '2개' },
    ]
    const result = enrichRecipeIngredients(ingredients, mockItems)
    // 삼겹살 is expiring (D-1), 계란 is fresh (D-14)
    expect(result[0].is_expiring).toBe(true)
    expect(result[1].is_expiring).toBe(false)
  })
})
