'use client'

import { useCallback, useState } from 'react'
import { Upload, ImagePlus, Loader2 } from 'lucide-react'

interface ScanUploaderProps {
  onUpload: (files: File[]) => void
  loading: boolean
  progress?: string
}

export function ScanUploader({ onUpload, loading, progress }: ScanUploaderProps) {
  const [dragActive, setDragActive] = useState(false)

  const handleFiles = useCallback((fileList: FileList) => {
    const files = Array.from(fileList).filter(f =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    )
    if (files.length > 0) {
      onUpload(files)
    }
  }, [onUpload])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleFiles(e.target.files)
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
        dragActive
          ? 'border-emerald-400 bg-emerald-50/60 scale-[1.02]'
          : 'border-gray-200 hover:border-gray-300'
      } ${loading ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div className={`mx-auto size-14 rounded-2xl flex items-center justify-center mb-4 transition-colors ${
        dragActive ? 'bg-emerald-100' : 'bg-gray-100'
      }`}>
        {loading ? (
          <Loader2 className="size-7 text-emerald-600 animate-spin" />
        ) : (
          <Upload className={`size-7 ${dragActive ? 'text-emerald-600' : 'text-gray-400'}`} />
        )}
      </div>

      <p className="text-gray-700 font-medium mb-1">
        {loading ? '분석 중...' : '구매 스크린샷을 올려주세요'}
      </p>
      <p className="text-xs text-gray-400 mb-5">
        쿠팡, 컬리, 와이즐리 등 · 여러 장 선택 가능
      </p>

      {loading && progress && (
        <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-sm font-medium px-4 py-2 rounded-full mb-4">
          <Loader2 className="size-3.5 animate-spin" />
          {progress}
        </div>
      )}

      {!loading && (
        <label className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl cursor-pointer transition-colors">
          <ImagePlus className="size-4" />
          이미지 선택
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleChange}
            className="hidden"
            disabled={loading}
          />
        </label>
      )}
    </div>
  )
}
