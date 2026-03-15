import { describe, it, expect, vi, beforeEach } from 'vitest'

// Mock Supabase
const mockInsert = vi.fn()
const mockSelect = vi.fn()
const mockFrom = vi.fn(() => ({
  insert: mockInsert,
  select: mockSelect,
}))
const mockGetUser = vi.fn()

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(() => Promise.resolve({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  })),
}))

describe('POST /api/items', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({
      data: { user: { id: 'user-123' } },
      error: null,
    })
  })

  it('returns 401 when not authenticated', async () => {
    mockGetUser.mockResolvedValueOnce({
      data: { user: null },
      error: null,
    })

    const { POST } = await import('@/app/api/items/route')
    const request = new Request('http://localhost/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('creates items and returns them', async () => {
    const items = [{
      name: '삼겹살',
      category: '육류',
      quantity: 1,
      unit: '팩',
      purchase_date: '2026-03-15',
      expiry_date: '2026-03-22',
      storage_type: '냉장',
      memo: '',
    }]

    mockInsert.mockReturnValue({
      select: vi.fn().mockResolvedValue({
        data: items.map(i => ({ ...i, id: 'item-1', user_id: 'user-123' })),
        error: null,
      }),
    })

    const { POST } = await import('@/app/api/items/route')
    const request = new Request('http://localhost/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    })

    const response = await POST(request)
    expect(response.status).toBe(201)
  })
})
