import { describe, it, expect, vi, beforeEach } from 'vitest'
import { parseClaudeResponse } from '@/lib/claude'

describe('parseClaudeResponse', () => {
  it('extracts items from valid JSON response', () => {
    const response = JSON.stringify({
      items: [
        { name: '삼겹살', quantity: 1, unit: '팩', price: 12900, category: '육류', storage_type: '냉장' },
        { name: '양파', quantity: 3, unit: '개', price: 3000, category: '채소', storage_type: '냉장' },
      ],
      source_detected: 'coupang',
      confidence: 'high',
    })

    const result = parseClaudeResponse(response)
    expect(result.items).toHaveLength(2)
    expect(result.items[0].name).toBe('삼겹살')
    expect(result.source_detected).toBe('coupang')
  })

  it('returns empty items for invalid JSON', () => {
    const result = parseClaudeResponse('not valid json')
    expect(result.items).toHaveLength(0)
  })

  it('handles JSON embedded in markdown code block', () => {
    const response = '```json\n{"items": [{"name": "우유", "quantity": 1, "unit": "개", "price": 2500, "category": "유제품", "storage_type": "냉장"}], "source_detected": "kurly", "confidence": "high"}\n```'
    const result = parseClaudeResponse(response)
    expect(result.items).toHaveLength(1)
    expect(result.items[0].name).toBe('우유')
  })
})
