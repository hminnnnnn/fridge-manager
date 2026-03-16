'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { CATEGORIES, STORAGE_TYPES, UNITS } from '@/lib/constants'
import type { FridgeItem, Category, StorageType, Unit } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ArrowLeft, Trash2, Loader2, Save } from 'lucide-react'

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

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
        <Loader2 className="size-6 animate-spin mb-2" />
        <span className="text-sm">불러오는 중...</span>
      </div>
    )
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
        <p className="text-sm">아이템을 찾을 수 없어요</p>
        <button
          onClick={() => router.back()}
          className="mt-3 text-emerald-600 text-sm font-medium"
        >
          돌아가기
        </button>
      </div>
    )
  }

  return (
    <div className="bg-gray-50/50 min-h-screen">
      <div className="px-4 pt-6 pb-8">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="size-9 flex items-center justify-center rounded-xl bg-white border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft className="size-4" />
          </button>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium bg-red-50 px-3 py-1.5 rounded-full transition-colors"
          >
            <Trash2 className="size-3.5" />
            삭제
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">상품명</Label>
            <Input
              type="text"
              value={item.name}
              onChange={e => setItem({ ...item, name: e.target.value })}
              className="h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">수량</Label>
              <Input
                type="number"
                value={item.quantity}
                onChange={e => setItem({ ...item, quantity: Number(e.target.value) })}
                className="h-10"
                min={1}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">단위</Label>
              <select
                value={item.unit}
                onChange={e => setItem({ ...item, unit: e.target.value as Unit })}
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
                value={item.category}
                onChange={e => setItem({ ...item, category: e.target.value as Category })}
                className="w-full h-10 border border-input rounded-lg px-2.5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-300 transition-colors"
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm text-gray-600 font-medium">보관</Label>
              <select
                value={item.storage_type}
                onChange={e => setItem({ ...item, storage_type: e.target.value as StorageType })}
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
              value={item.expiry_date}
              onChange={e => setItem({ ...item, expiry_date: e.target.value })}
              className="h-10"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">메모</Label>
            <Textarea
              value={item.memo || ''}
              onChange={e => setItem({ ...item, memo: e.target.value })}
              rows={2}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                저장 중...
              </>
            ) : (
              <>
                <Save className="size-4" />
                저장
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
