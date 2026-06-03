import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { markNotificationRead } from '@/lib/notifications'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [dbUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)
  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { id } = await request.json() as { id?: string }
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })

  // Scoped to the caller — a user can only mark their own notifications read.
  await markNotificationRead(id, dbUser.id)
  return NextResponse.json({ ok: true })
}
