// src/app/items/[id]/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { CATEGORIES, STORAGE_TYPES, UNITS } from '@/lib/constants'
import type { FridgeItem, Category, StorageType, Unit } from '@/lib/types'

export default function ItemDetailPage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string

  const [item, setItem] = useState<FridgeItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch(`/api/items/${id}`)
      .then(r => r.json())
      .then(data => {
        setItem(data.item || null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    if (!item) return
    setSaving(true)
    const { id: _id, user_id: _uid, created_at: _ca, updated_at: _ua, scan_id: _sid, consumed_at: _con, ...updates } = item
    const res = await fetch(`/api/items/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    if (res.ok) router.push('/dashboard')
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠어요?')) return
    await fetch(`/api/items/${id}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  if (loading) return <div className="p-4 text-center text-gray-400">로딩 중...</div>
  if (!item) return <div className="p-4 text-center text-gray-400">아이템을 찾을 수 없어요</div>

  return (
    <div className="px-4 pt-6 pb-8">
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => router.back()} className="text-gray-500">← 뒤로</button>
        <button onClick={handleDelete} className="text-red-500 text-sm">삭제</button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-500">상품명</label>
          <input type="text" value={item.name} onChange={e => setItem({ ...item, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 mt-1" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-500">수량</label>
            <input type="number" value={item.quantity} onChange={e => setItem({ ...item, quantity: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2 mt-1" min={1} />
          </div>
          <div>
            <label className="text-sm text-gray-500">단위</label>
            <select value={item.unit} onChange={e => setItem({ ...item, unit: e.target.value as Unit })} className="w-full border rounded-lg px-3 py-2 mt-1">
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-gray-500">카테고리</label>
            <select value={item.category} onChange={e => setItem({ ...item, category: e.target.value as Category })} className="w-full border rounded-lg px-3 py-2 mt-1">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-500">보관</label>
            <select value={item.storage_type} onChange={e => setItem({ ...item, storage_type: e.target.value as StorageType })} className="w-full border rounded-lg px-3 py-2 mt-1">
              {STORAGE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="text-sm text-gray-500">유통기한</label>
          <input type="date" value={item.expiry_date} onChange={e => setItem({ ...item, expiry_date: e.target.value })} className="w-full border rounded-lg px-3 py-2 mt-1" />
        </div>
        <div>
          <label className="text-sm text-gray-500">메모</label>
          <textarea value={item.memo || ''} onChange={e => setItem({ ...item, memo: e.target.value })} className="w-full border rounded-lg px-3 py-2 mt-1" rows={2} />
        </div>
        <button onClick={handleSave} disabled={saving} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50">
          {saving ? '저장 중...' : '저장'}
        </button>
      </div>
    </div>
  )
}
