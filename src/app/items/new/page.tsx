'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CATEGORIES, STORAGE_TYPES, UNITS, getDefaultExpiryDays } from '@/lib/constants'
import type { Category, StorageType, Unit } from '@/lib/types'
import { BottomNav } from '@/components/bottom-nav'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Loader2, PlusCircle } from 'lucide-react'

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
    <div className="pb-20 bg-gray-50/50 min-h-screen">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => router.back()}
            className="size-9 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="size-4" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">직접 추가</h1>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">상품명 *</Label>
            <Input
              type="text"
              value={form.name}
              onChange={e => updateField('name', e.target.value)}
              placeholder="예: 삼겹살"
              className="h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">수량</Label>
              <Input
                type="number"
                value={form.quantity}
                onChange={e => updateField('quantity', Number(e.target.value))}
                className="h-10"
                min={1}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">단위</Label>
              <select
                value={form.unit}
                onChange={e => updateField('unit', e.target.value as Unit)}
                className="w-full h-10 border border-input rounded-lg px-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300 transition-colors"
              >
                {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">카테고리</Label>
              <select
                value={form.category}
                onChange={e => updateField('category', e.target.value as Category)}
                className="w-full h-10 border border-input rounded-lg px-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300 transition-colors"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">보관</Label>
              <select
                value={form.storage_type}
                onChange={e => updateField('storage_type', e.target.value as StorageType)}
                className="w-full h-10 border border-input rounded-lg px-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300 transition-colors"
              >
                {STORAGE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">유통기한</Label>
            <Input
              type="date"
              value={form.expiry_date}
              onChange={e => updateField('expiry_date', e.target.value)}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">메모</Label>
            <Textarea
              value={form.memo}
              onChange={e => updateField('memo', e.target.value)}
              rows={2}
              placeholder="선택사항"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={saving || !form.name.trim()}
            className="w-full py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                등록 중...
              </>
            ) : (
              <>
                <PlusCircle className="size-4" />
                등록하기
              </>
            )}
          </button>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
