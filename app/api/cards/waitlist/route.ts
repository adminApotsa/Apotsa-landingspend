import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cardWaitlist, users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { limit } from '@/lib/ratelimit'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { success } = await limit('waitlist', user.id)
  if (!success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  // companyId comes from the session — never the request body.
  const [dbUser] = await db
    .select({ companyId: users.companyId })
    .from(users)
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)
  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { email } = await request.json() as { email?: string }
  if (!email) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  try {
    await db.insert(cardWaitlist).values({
      id: createId(),
      companyId: dbUser.companyId,
      email,
      createdAt: new Date(),
    })
  } catch {
    // Already on waitlist — ignore duplicate key error
  }

  return NextResponse.json({ ok: true })
}
