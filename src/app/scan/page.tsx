// src/app/scan/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BottomNav } from '@/components/bottom-nav'
import { ScanUploader } from '@/components/scan-uploader'
import { ScanResultEditor, type ConfirmedItem } from '@/components/scan-result-editor'
import type { ScannedItem } from '@/lib/types'

type ScanStep = 'upload' | 'review'

export default function ScanPage() {
  const router = useRouter()
  const [step, setStep] = useState<ScanStep>('upload')
  const [scanning, setScanning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [items, setItems] = useState<ScannedItem[]>([])
  const [scanId, setScanId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (file: File) => {
    setScanning(true)
    setError(null)

    const formData = new FormData()
    formData.append('image', file)

    try {
      const res = await fetch('/api/scan', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message || '스캔에 실패했습니다.')
        setScanning(false)
        return
      }

      setItems(data.items)
      setScanId(data.scan_id)
      setStep('review')
    } catch {
      setError('네트워크 오류가 발생했습니다.')
    } finally {
      setScanning(false)
    }
  }

  const handleConfirm = async (confirmedItems: ConfirmedItem[]) => {
    setSaving(true)
    const today = new Date().toISOString().split('T')[0]

    const payload = {
      items: confirmedItems.map(item => ({
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        unit: item.unit,
        purchase_date: today,
        expiry_date: item.expiry_date,
        storage_type: item.storage_type,
        memo: '',
        scan_id: scanId,
      })),
    }

    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        router.push('/dashboard')
      } else {
        setError('등록에 실패했습니다.')
      }
    } catch {
      setError('네트워크 오류가 발생했습니다.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="pb-20">
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-xl font-bold text-gray-900 mb-4">📷 스크린샷 스캔</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 mb-4">
            {error}
            <button onClick={() => { setError(null); setStep('upload') }} className="ml-2 underline">
              다시 시도
            </button>
          </div>
        )}

        {step === 'upload' && (
          <ScanUploader onUpload={handleUpload} loading={scanning} />
        )}

        {step === 'review' && (
          <ScanResultEditor items={items} onConfirm={handleConfirm} loading={saving} />
        )}
      </div>

      <BottomNav />
    </div>
  )
}
