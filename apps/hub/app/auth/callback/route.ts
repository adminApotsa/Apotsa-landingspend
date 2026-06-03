import { createClient } from '@apotsa/auth/server'
import { NextResponse } from 'next/server'
import { db, users, companies } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { safeRedirectPath } from '@apotsa/auth/safe-redirect'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // Prevent open redirects — only allow same-origin local paths.
  const next = safeRedirectPath(searchParams.get('next'), '/launcher')

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const existing = await db
          .select()
          .from(users)
          .where(eq(users.supabaseUserId, user.id))
          .limit(1)

        if (existing.length === 0) {
          const meta = user.user_metadata
          const companyId = createId()
          const userId = createId()

          await db.insert(companies).values({
            id: companyId,
            name: meta.company_name || 'My Company',
            createdAt: new Date(),
            updatedAt: new Date(),
          })

          await db.insert(users).values({
            id: userId,
            supabaseUserId: user.id,
            email: user.email!,
            name: meta.name || user.email!.split('@')[0],
            companyId,
            role: 'admin',
            createdAt: new Date(),
            updatedAt: new Date(),
          })

          return NextResponse.redirect(`${origin}/onboarding`)
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/sign-in`)
}
