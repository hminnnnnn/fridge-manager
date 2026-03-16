import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { recommendRecipes } from '@/lib/recipe'

// 사용자별 쿨다운 (10초)
const cooldownMap = new Map<string, number>()
const COOLDOWN_MS = 10_000

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 쿨다운 체크
  const lastRequest = cooldownMap.get(user.id) ?? 0
  if (Date.now() - lastRequest < COOLDOWN_MS) {
    return NextResponse.json(
      { error: '잠시 후 다시 시도해주세요 (10초 쿨다운)' },
      { status: 429 }
    )
  }
  cooldownMap.set(user.id, Date.now())

  // 소비 안 된 아이템 조회
  const { data: items, error: fetchError } = await supabase
    .from('fridge_items')
    .select('*')
    .eq('user_id', user.id)
    .is('consumed_at', null)
    .order('expiry_date', { ascending: true })

  if (fetchError) {
    return NextResponse.json({ error: fetchError.message }, { status: 500 })
  }

  if (!items || items.length === 0) {
    return NextResponse.json(
      { error: '냉장고에 재료가 없습니다. 먼저 재료를 등록해주세요.' },
      { status: 422 }
    )
  }

  try {
    const recipes = await recommendRecipes(items)
    return NextResponse.json({ recipes })
  } catch (err) {
    console.error('[recipes/recommend]', err)
    const message = err instanceof Error ? err.message : 'AI 추천 실패'
    return NextResponse.json({ error: message }, { status: 422 })
  }
}
