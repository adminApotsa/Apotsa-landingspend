import { createClient } from '@apotsa/auth/server'
import { NextResponse } from 'next/server'
import { db, users } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { safeRedirectPath } from '@apotsa/auth/safe-redirect'
import { isPlatformStaffEmail } from '@apotsa/auth'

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
        // Staff are managed via the PLATFORM_STAFF_EMAILS allowlist and have no
        // users row — send them to the admin area.
        if (isPlatformStaffEmail(user.email)) {
          return NextResponse.redirect(`${origin}/admin`)
        }

        const existing = await db
          .select()
          .from(users)
          .where(eq(users.supabaseUserId, user.id))
          .limit(1)

        // Self-serve signup is retired: accounts come only from the admin panel or
        // invite acceptance, so we never auto-create an org here. An authenticated
        // user with no provisioned account is bounced back to sign-in.
        if (existing.length === 0) {
          return NextResponse.redirect(`${origin}/sign-in`)
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/sign-in`)
}
