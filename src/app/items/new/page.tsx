// src/app/items/new/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CATEGORIES, STORAGE_TYPES, UNITS, getDefaultExpiryDays } from '@/lib/constants'
import type { Category, StorageType, Unit } from '@/lib/types'
import { BottomNav } from '@/components/bottom-nav'

export default function NewItemPage() {
  const router = useRouter()
  const [saving, setSaving] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const defaultExpiry = new Date()
  defaultExpiry.setDate(defaultExpiry.getDate() + 7)

  const [form, setForm] = useState({
    name: '',
    category: '기타' as Category,
    quantity: 1,
    unit: '개' as Unit,
    storage_type: '냉장' as StorageType,
    purchase_date: today,
    expiry_date: defaultExpiry.toISOString().split('T')[0],
    memo: '',
  })

  const updateField = <K extends keyof typeof form>(key: K, value: typeof form[K]) => {
    const updated = { ...form, [key]: value }

    if (key === 'category' || key === 'storage_type') {
      const cat = key === 'category' ? (value as Category) : form.category
      const st = key === 'storage_type' ? (value as StorageType) : form.storage_type
      const days = getDefaultExpiryDays(cat, st)
      const expiry = new Date()
      expiry.setDate(expiry.getDate() + days)
      updated.expiry_date = expiry.toISOString().split('T')[0]
    }

    setForm(updated)
  }

  const handleSubmit = async () => {
    if (!form.name.trim()) return
    setSaving(true)

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [form] }),
    })

    if (res.ok) router.push('/dashboard')
    setSaving(false)
  }

  return (
    <div className="pb-20">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center mb-6">
          <button onClick={() => router.back()} className="text-gray-500 mr-3">← 뒤로</button>
          <h1 className="text-xl font-bold text-gray-900">직접 추가</h1>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-gray-500">상품명 *</label>
            <input type="text" value={form.name} onChange={e => updateField('name', e.target.value)} placeholder="예: 삼겹살" className="w-full border rounded-lg px-3 py-2 mt-1" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-500">수량</label>
              <input type="number" value={form.quantity} onChange={e => updateField('quantity', Number(e.target.value))} className="w-full border rounded-lg px-3 py-2 mt-1" min={1} />
            </div>
            <div>
              <label className="text-sm text-gray-500">단위</label>
              <select value={form.unit} onChange={e => updateField('unit', e.target.value as Unit)} className="w-full border rounded-lg px-3 py-2 mt-1">
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-sm text-gray-500">카테고리</label>
              <select value={form.category} onChange={e => updateField('category', e.target.value as Category)} className="w-full border rounded-lg px-3 py-2 mt-1">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-500">보관</label>
              <select value={form.storage_type} onChange={e => updateField('storage_type', e.target.value as StorageType)} className="w-full border rounded-lg px-3 py-2 mt-1">
                {STORAGE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-gray-500">유통기한</label>
            <input type="date" value={form.expiry_date} onChange={e => updateField('expiry_date', e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
          </div>
          <div>
            <label className="text-sm text-gray-500">메모</label>
            <textarea value={form.memo} onChange={e => updateField('memo', e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" rows={2} placeholder="선택사항" />
          </div>
          <button onClick={handleSubmit} disabled={saving || !form.name.trim()} className="w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50">
            {saving ? '등록 중...' : '등록하기'}
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
