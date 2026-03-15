// src/components/scan-uploader.tsx
'use client'

import { useCallback, useState } from 'react'

interface ScanUploaderProps {
  onUpload: (file: File) => void
  loading: boolean
}

export function ScanUploader({ onUpload, loading }: ScanUploaderProps) {
  const [dragActive, setDragActive] = useState(false)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files[0]
    if (file) onUpload(file)
  }, [onUpload])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onUpload(file)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={`border-2 border-dashed rounded-2xl p-8 text-center transition ${
        dragActive ? 'border-emerald-500 bg-emerald-50' : 'border-gray-300'
      } ${loading ? 'opacity-50 pointer-events-none' : ''}`}
    >
      <div className="text-4xl mb-3">📷</div>
      <p className="text-gray-600 mb-1 font-medium">구매 스크린샷을 올려주세요</p>
      <p className="text-xs text-gray-400 mb-4">쿠팡, 컬리, 와이즐리 등</p>

      <label className="inline-block px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium cursor-pointer hover:bg-emerald-700 transition">
        {loading ? '분석 중...' : '이미지 선택'}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleChange}
          className="hidden"
          disabled={loading}
        />
      </label>
    </div>
  )
}
