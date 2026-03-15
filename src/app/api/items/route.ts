import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const { items, scan_id } = body

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Items array is required' }, { status: 400 })
  }

  const itemsWithUser = items.map((item: Record<string, unknown>) => ({
    ...item,
    user_id: user.id,
    scan_id: scan_id ?? item.scan_id ?? null,
  }))

  const { data, error } = await supabase
    .from('fridge_items')
    .insert(itemsWithUser)
    .select()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ items: data }, { status: 201 })
}

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user }, error: authError } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status')
  const category = searchParams.get('category')
  const storageType = searchParams.get('storage_type')
  const sort = searchParams.get('sort') || 'expiry_date'
  const order = searchParams.get('order') || 'asc'
  const includeConsumed = searchParams.get('include_consumed') === 'true'

  let query = supabase
    .from('fridge_items')
    .select('*')
    .eq('user_id', user.id)

  if (!includeConsumed) {
    query = query.is('consumed_at', null)
  }

  if (category) {
    const categories = category.split(',')
    query = query.in('category', categories)
  }

  if (storageType) {
    query = query.eq('storage_type', storageType)
  }

  const ascending = order === 'asc'
  query = query.order(sort, { ascending })

  const { data, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Apply status filter client-side (computed field)
  let filtered = data || []
  if (status) {
    const { calculateStatus } = await import('@/lib/status')
    const statuses = status.split(',')
    filtered = filtered.filter(item =>
      statuses.includes(calculateStatus(item.expiry_date, item.consumed_at))
    )
  }

  return NextResponse.json({ items: filtered })
}
