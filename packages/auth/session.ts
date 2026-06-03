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

  if (!result[0]) return null

  return {
    ...result[0].users,
    company: result[0].companies,
  }
}

export async function requireUser() {
  const user = await getAuthUser()
  // Auth lives on the hub. In the hub NEXT_PUBLIC_AUTH_URL is unset, so this is
  // the same-origin '/sign-in'; product apps (spend) set it to the hub origin so
  // unauthenticated server renders fall through to the hub login.
  if (!user) redirect(`${process.env.NEXT_PUBLIC_AUTH_URL ?? ''}/sign-in`)
  return user
}

export async function requireRole(roles: string[]) {
  const user = await requireUser()
  if (!roles.includes(user.role)) redirect('/dashboard')
  return user
}
