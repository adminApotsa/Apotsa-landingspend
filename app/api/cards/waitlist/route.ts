import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { cardWaitlist } from '@/lib/db/schema'
import { createId } from '@paralleldrive/cuid2'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { companyId, email } = await request.json() as { companyId?: string; email?: string }
  if (!companyId || !email) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

  try {
    await db.insert(cardWaitlist).values({
      id: createId(),
      companyId,
      email,
      createdAt: new Date(),
    })
  } catch {
    // Already on waitlist — ignore duplicate key error
  }

  return NextResponse.json({ ok: true })
}
