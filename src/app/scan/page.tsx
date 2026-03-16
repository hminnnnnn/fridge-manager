'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BottomNav } from '@/components/bottom-nav'
import { ScanUploader } from '@/components/scan-uploader'
import { ScanResultEditor, type ConfirmedItem } from '@/components/scan-result-editor'
import type { ScannedItem } from '@/lib/types'
import { ScanLine, AlertCircle, RotateCcw } from 'lucide-react'

type ScanStep = 'upload' | 'review'

export default function ScanPage() {
  const router = useRouter()
  const [step, setStep] = useState<ScanStep>('upload')
  const [scanning, setScanning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [items, setItems] = useState<ScannedItem[]>([])
  const [scanIds, setScanIds] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState('')

  const handleUpload = async (files: File[]) => {
    setScanning(true)
    setError(null)
    setProgress(`${files.length}장 중 0장 분석 완료...`)

    const allItems: ScannedItem[] = []
    const allScanIds: string[] = []
    let completed = 0
    let failed = 0

    const results = await Promise.allSettled(
      files.map(async (file) => {
        const formData = new FormData()
        formData.append('image', file)

        const res = await fetch('/api/scan', { method: 'POST', body: formData })
        const data = await res.json()

        completed++
        setProgress(`${files.length}장 중 ${completed}장 분석 완료...`)

        if (!res.ok) {
          failed++
          throw new Error(data.message || '스캔 실패')
        }

        return data
      })
    )

    for (const result of results) {
      if (result.status === 'fulfilled') {
        allItems.push(...result.value.items)
        allScanIds.push(result.value.scan_id)
      }
    }

    setScanning(false)
    setProgress('')

    if (allItems.length === 0) {
      setError('이미지에서 상품 정보를 인식할 수 없습니다.')
      return
    }

    if (failed > 0) {
      setError(`${files.length}장 중 ${failed}장 스캔 실패 (성공한 ${allItems.length}개 항목 표시 중)`)
    }

    setItems(allItems)
    setScanIds(allScanIds)
    setStep('review')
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
        scan_id: scanIds[0] || null,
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
    <div className="pb-20 bg-gray-50/50 min-h-screen">
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="size-9 bg-emerald-100 rounded-xl flex items-center justify-center">
            <ScanLine className="size-5 text-emerald-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">스크린샷 스캔</h1>
        </div>

        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-700 mb-4">
            <AlertCircle className="size-4 mt-0.5 flex-shrink-0 text-red-500" />
            <div className="flex-1">
              {error}
              <button
                onClick={() => { setError(null); setStep('upload') }}
                className="flex items-center gap-1 mt-1.5 text-red-600 font-medium hover:text-red-700"
              >
                <RotateCcw className="size-3" />
                다시 시도
              </button>
            </div>
          </div>
        )}

        {step === 'upload' && (
          <ScanUploader onUpload={handleUpload} loading={scanning} progress={progress} />
        )}

        {step === 'review' && (
          <ScanResultEditor items={items} onConfirm={handleConfirm} loading={saving} />
        )}
      </div>

      <BottomNav />
    </div>
  )
}
