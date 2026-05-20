import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { markNotificationRead } from '@/lib/notifications'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await request.json() as { id?: string }
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  await markNotificationRead(id)
  return NextResponse.json({ ok: true })
}
