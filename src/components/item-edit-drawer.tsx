'use client'

import { useState, useEffect } from 'react'
import type { FridgeItem, Category, StorageType, Unit } from '@/lib/types'
import { CATEGORIES, STORAGE_TYPES, UNITS } from '@/lib/constants'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from '@/components/ui/drawer'
import { Trash2, Loader2, Save } from 'lucide-react'

interface ItemEditDrawerProps {
  item: FridgeItem | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function ItemEditDrawer({ item, open, onOpenChange, onSaved }: ItemEditDrawerProps) {
  const [form, setForm] = useState<FridgeItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (item) setForm({ ...item })
  }, [item])

  if (!form) return null

  const updateField = <K extends keyof FridgeItem>(key: K, value: FridgeItem[K]) => {
    setForm(prev => prev ? { ...prev, [key]: value } : prev)
  }

  const handleSave = async () => {
    if (!form) return
    setSaving(true)
    // Explicitly pick only DB columns — form may be FridgeItemWithStatus at runtime
    // which includes computed fields (status, days_until_expiry) that don't exist in DB
    const updates = {
      name: form.name,
      quantity: form.quantity,
      unit: form.unit,
      category: form.category,
      storage_type: form.storage_type,
      expiry_date: form.expiry_date,
      memo: form.memo,
    }
    const res = await fetch(`/api/items/${form.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    })
    setSaving(false)
    if (res.ok) {
      onOpenChange(false)
      onSaved()
    }
  }

  const handleDelete = async () => {
    if (!form || !confirm('정말 삭제하시겠어요?')) return
    setDeleting(true)
    await fetch(`/api/items/${form.id}`, { method: 'DELETE' })
    setDeleting(false)
    onOpenChange(false)
    onSaved()
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[85vh]">
        <DrawerHeader className="flex items-center justify-between">
          <DrawerTitle className="text-lg font-bold">식품 수정</DrawerTitle>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium bg-red-50 px-3 py-1.5 rounded-full transition-colors"
          >
            <Trash2 className="size-3.5" />
            {deleting ? '삭제 중...' : '삭제'}
          </button>
        </DrawerHeader>

        <div className="px-4 pb-2 overflow-y-auto space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-gray-600 font-medium">상품명</Label>
            <Input
              type="text"
              value={form.name}
              onChange={e => updateField('name', e.target.value)}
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
              value={form.memo || ''}
              onChange={e => updateField('memo', e.target.value)}
              rows={2}
              placeholder="선택사항"
            />
          </div>
        </div>

        <DrawerFooter className="pt-2">
          <button
            onClick={handleSave}
            disabled={saving || !form.name.trim()}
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
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
