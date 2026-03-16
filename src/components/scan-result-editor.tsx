'use client'

import { useState } from 'react'
import { Check, Loader2, Package } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { ScannedItem, Category, StorageType, Unit } from '@/lib/types'
import { CATEGORIES, STORAGE_TYPES, UNITS, getDefaultExpiryDays } from '@/lib/constants'

interface ScanResultEditorProps {
  items: ScannedItem[]
  onConfirm: (items: ConfirmedItem[]) => void
  loading: boolean
}

export interface ConfirmedItem extends ScannedItem {
  selected: boolean
  expiry_date: string
}

export function ScanResultEditor({ items, onConfirm, loading }: ScanResultEditorProps) {
  const today = new Date().toISOString().split('T')[0]

  const [editableItems, setEditableItems] = useState<ConfirmedItem[]>(
    items.map(item => {
      const days = getDefaultExpiryDays(item.category, item.storage_type)
      const expiry = new Date()
      expiry.setDate(expiry.getDate() + days)
      return {
        ...item,
        selected: true,
        expiry_date: expiry.toISOString().split('T')[0],
      }
    })
  )

  const updateItem = (index: number, updates: Partial<ConfirmedItem>) => {
    setEditableItems(prev => prev.map((item, i) =>
      i === index ? { ...item, ...updates } : item
    ))
  }

  const selectedItems = editableItems.filter(i => i.selected)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">인식 결과</h3>
          <p className="text-xs text-gray-400 mt-0.5">
            {selectedItems.length}개 선택 / {editableItems.length}개 인식
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
          <Package className="size-3" />
          {selectedItems.length}개
        </div>
      </div>

      <div className="space-y-3 mb-5">
        {editableItems.map((item, index) => (
          <div
            key={index}
            className={`rounded-xl border p-3.5 transition-all ${
              item.selected
                ? 'border-emerald-200 bg-emerald-50/30 shadow-sm'
                : 'border-gray-200 opacity-50'
            }`}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <label className="relative flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={item.selected}
                  onChange={(e) => updateItem(index, { selected: e.target.checked })}
                  className="peer sr-only"
                />
                <div className="size-5 rounded-md border-2 border-gray-300 peer-checked:border-emerald-600 peer-checked:bg-emerald-600 transition-colors flex items-center justify-center">
                  {item.selected && <Check className="size-3 text-white" />}
                </div>
              </label>
              <Input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(index, { name: e.target.value })}
                className="flex-1 h-8 text-sm font-medium border-0 bg-transparent px-1 focus-visible:ring-0 focus-visible:border-b focus-visible:border-emerald-500"
              />
            </div>

            {item.selected && (
              <div className="grid grid-cols-2 gap-2.5 ml-[30px]">
                <div className="space-y-1">
                  <Label className="text-xs text-gray-400">수량</Label>
                  <Input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                    className="h-8 text-sm"
                    min={1}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-400">단위</Label>
                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(index, { unit: e.target.value as Unit })}
                    className="w-full h-8 text-sm border border-input rounded-lg px-2.5 bg-transparent"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-400">카테고리</Label>
                  <select
                    value={item.category}
                    onChange={(e) => {
                      const cat = e.target.value as Category
                      const days = getDefaultExpiryDays(cat, item.storage_type)
                      const expiry = new Date()
                      expiry.setDate(expiry.getDate() + days)
                      updateItem(index, {
                        category: cat,
                        expiry_date: expiry.toISOString().split('T')[0],
                      })
                    }}
                    className="w-full h-8 text-sm border border-input rounded-lg px-2.5 bg-transparent"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs text-gray-400">보관</Label>
                  <select
                    value={item.storage_type}
                    onChange={(e) => {
                      const st = e.target.value as StorageType
                      const days = getDefaultExpiryDays(item.category, st)
                      const expiry = new Date()
                      expiry.setDate(expiry.getDate() + days)
                      updateItem(index, {
                        storage_type: st,
                        expiry_date: expiry.toISOString().split('T')[0],
                      })
                    }}
                    className="w-full h-8 text-sm border border-input rounded-lg px-2.5 bg-transparent"
                  >
                    {STORAGE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2 space-y-1">
                  <Label className="text-xs text-gray-400">유통기한</Label>
                  <Input
                    type="date"
                    value={item.expiry_date}
                    onChange={(e) => updateItem(index, { expiry_date: e.target.value })}
                    className="h-8 text-sm"
                    min={today}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={() => onConfirm(selectedItems)}
        disabled={loading || selectedItems.length === 0}
        className="w-full py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            등록 중...
          </>
        ) : (
          `${selectedItems.length}개 아이템 등록`
        )}
      </button>
    </div>
  )
}
