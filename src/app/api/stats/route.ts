import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { calculateStatus } from '@/lib/status'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data, error } = await supabase
    .from('fridge_items')
    .select('expiry_date, consumed_at')
    .eq('user_id', user.id)
    .is('consumed_at', null)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const items = data || []
  const stats = {
    total: items.length,
    expiring_soon: items.filter(i => calculateStatus(i.expiry_date, null) === 'expiring_soon').length,
    expired: items.filter(i => calculateStatus(i.expiry_date, null) === 'expired').length,
  }

  return NextResponse.json(stats)
}
