import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { analyzeScreenshot } from '@/lib/claude'

const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await request.formData()
  const image = formData.get('image') as File | null
  const source = (formData.get('source') as string) || 'other'

  if (!image) {
    return NextResponse.json({ error: '이미지를 선택해주세요.' }, { status: 400 })
  }

  if (!ALLOWED_TYPES.includes(image.type)) {
    return NextResponse.json(
      { error: 'JPEG, PNG, WebP 형식만 지원합니다.' },
      { status: 400 }
    )
  }

  if (image.size > MAX_FILE_SIZE) {
    return NextResponse.json(
      { error: '이미지 크기는 5MB 이하여야 합니다.' },
      { status: 400 }
    )
  }

  // Read buffer ONCE before any consumption
  const buffer = await image.arrayBuffer()
  const base64 = Buffer.from(buffer).toString('base64')

  // Upload to Supabase Storage (use buffer copy)
  const fileName = `${user.id}/${Date.now()}-${image.name}`
  const { error: uploadError } = await supabase.storage
    .from('scans')
    .upload(fileName, Buffer.from(buffer), {
      contentType: image.type,
    })

  if (uploadError) {
    console.error('[scan] Storage upload error:', uploadError)
    return NextResponse.json(
      { error: '이미지 업로드에 실패했습니다.' },
      { status: 500 }
    )
  }

  // Call Claude Vision API
  let result
  try {
    result = await analyzeScreenshot(base64, image.type)
  } catch (error: unknown) {
    console.error('[scan] Claude API error:', error)
    const isRateLimit = error instanceof Error && error.message.includes('rate')
    if (isRateLimit) {
      return NextResponse.json(
        { error: 'RATE_LIMITED', message: '잠시 후 다시 시도해주세요.' },
        { status: 429 }
      )
    }
    return NextResponse.json(
      { error: 'SCAN_FAILED', message: error instanceof Error ? error.message : '이미지에서 상품 정보를 인식할 수 없습니다.' },
      { status: 422 }
    )
  }

  if (result.items.length === 0) {
    return NextResponse.json(
      { error: 'SCAN_FAILED', message: '이미지에서 상품 정보를 인식할 수 없습니다.' },
      { status: 422 }
    )
  }

  // Save scan record
  const { data: scan, error: scanError } = await supabase
    .from('scans')
    .insert({
      user_id: user.id,
      image_url: fileName,
      source: result.source_detected || source,
      raw_result: result,
      processed_items_count: result.items.length,
    })
    .select()
    .single()

  if (scanError) {
    return NextResponse.json({ error: scanError.message }, { status: 500 })
  }

  return NextResponse.json({
    scan_id: scan.id,
    items: result.items,
    source: result.source_detected || source,
  })
}
