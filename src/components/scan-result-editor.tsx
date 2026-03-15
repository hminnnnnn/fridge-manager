// src/components/scan-result-editor.tsx
'use client'

import { useState } from 'react'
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
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900">
          인식 결과 ({selectedItems.length}/{editableItems.length})
        </h3>
      </div>

      <div className="space-y-3 mb-4">
        {editableItems.map((item, index) => (
          <div
            key={index}
            className={`border rounded-lg p-3 ${item.selected ? 'border-emerald-200 bg-emerald-50/50' : 'border-gray-200 opacity-50'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={item.selected}
                onChange={(e) => updateItem(index, { selected: e.target.checked })}
                className="rounded"
              />
              <input
                type="text"
                value={item.name}
                onChange={(e) => updateItem(index, { name: e.target.value })}
                className="flex-1 text-sm font-medium bg-transparent border-b border-transparent focus:border-emerald-500 outline-none"
              />
            </div>

            {item.selected && (
              <div className="grid grid-cols-2 gap-2 ml-6">
                <div>
                  <label className="text-xs text-gray-500">수량</label>
                  <input
                    type="number"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, { quantity: Number(e.target.value) })}
                    className="w-full text-sm border rounded px-2 py-1"
                    min={1}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">단위</label>
                  <select
                    value={item.unit}
                    onChange={(e) => updateItem(index, { unit: e.target.value as Unit })}
                    className="w-full text-sm border rounded px-2 py-1"
                  >
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500">카테고리</label>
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
                    className="w-full text-sm border rounded px-2 py-1"
                  >
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-500">보관</label>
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
                    className="w-full text-sm border rounded px-2 py-1"
                  >
                    {STORAGE_TYPES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-gray-500">유통기한</label>
                  <input
                    type="date"
                    value={item.expiry_date}
                    onChange={(e) => updateItem(index, { expiry_date: e.target.value })}
                    className="w-full text-sm border rounded px-2 py-1"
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
        className="w-full py-3 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700 transition disabled:opacity-50"
      >
        {loading ? '등록 중...' : `${selectedItems.length}개 아이템 등록`}
      </button>
    </div>
  )
}
