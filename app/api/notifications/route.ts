import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { getRecentNotifications, getUnreadCount } from '@/lib/notifications'
import { db } from '@/lib/db'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const [dbUser] = await db
    .select()
    .from(users)
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)

  if (!dbUser) return NextResponse.json({ items: [], unreadCount: 0 })

  const [items, unreadCount] = await Promise.all([
    getRecentNotifications(dbUser.id),
    getUnreadCount(dbUser.id),
  ])

  return NextResponse.json({ items, unreadCount })
}
