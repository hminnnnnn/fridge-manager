import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

const VALID_DIFFICULTIES = ['쉬움', '보통', '어려움']

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { title, difficulty, cook_time, description, ingredients, steps, used_fridge_items } = body

  if (!title || !Array.isArray(ingredients) || !Array.isArray(steps)) {
    return NextResponse.json({ error: '필수 항목이 누락되었습니다' }, { status: 400 })
  }

  const normalizedDifficulty = VALID_DIFFICULTIES.includes(difficulty) ? difficulty : '보통'

  const { data, error } = await supabase
    .from('saved_recipes')
    .insert({
      user_id: user.id,
      title,
      difficulty: normalizedDifficulty,
      cook_time: cook_time || null,
      description: description || null,
      ingredients,
      steps,
      used_fridge_items: used_fridge_items || [],
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ recipe: data }, { status: 201 })
}
