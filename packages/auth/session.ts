import { createClient } from './server'
import { redirect } from 'next/navigation'
import { db, users, companies } from '@apotsa/db'
import { eq } from 'drizzle-orm'

export async function getAuthUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const result = await db
    .select()
    .from(users)
    .leftJoin(companies, eq(users.companyId, companies.id))
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)

  const row = result[0]
  if (!row) return null
  if (row.users.deletedAt) return null
  if (row.companies?.deactivatedAt) return null

  return {
    ...row.users,
    company: row.companies,
  }
}

export async function requireUser() {
  const user = await getAuthUser()
  // Auth lives on the hub. In the hub NEXT_PUBLIC_AUTH_URL is unset, so this is
  // the same-origin '/sign-in'; product apps (spend) set it to the hub origin so
  // unauthenticated server renders fall through to the hub login.
  if (!user) redirect(`${process.env.NEXT_PUBLIC_AUTH_URL ?? ''}/sign-in`)
  // First-login security: staff-provisioned users get a temp password and must
  // rotate it before doing anything else. The change-password page uses the raw
  // Supabase client (not requireUser) so it doesn't loop back here.
  if (user.mustChangePassword) {
    redirect(`${process.env.NEXT_PUBLIC_AUTH_URL ?? ''}/change-password`)
  }
  return user
}

export async function requireRole(roles: string[]) {
  const user = await requireUser()
  if (!roles.includes(user.role)) redirect('/dashboard')
  return user
}

/**
 * Is this email an APOTSA platform staffer? Staff are an env allowlist
 * (PLATFORM_STAFF_EMAILS, comma-separated) checked against the Supabase user's
 * email — they have no `users` row (which requires a companyId), so the regular
 * db-backed session helpers don't apply to them.
 */
export function isPlatformStaffEmail(email?: string | null): boolean {
  const list = (process.env.PLATFORM_STAFF_EMAILS ?? '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  return !!email && list.includes(email.toLowerCase())
}

/**
 * Gate the super-admin area. Works off the RAW Supabase user (not getAuthUser,
 * which joins `users` and returns null for staff). Returns the Supabase user.
 */
export async function requirePlatformStaff() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || !isPlatformStaffEmail(user.email)) {
    redirect('/sign-in')
  }
  return user
}
