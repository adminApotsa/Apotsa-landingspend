import { createClient } from './supabase/server'
import { redirect } from 'next/navigation'
import { db } from './db'
import { users, companies } from './db/schema'
import { eq } from 'drizzle-orm'
import { cookies } from 'next/headers'
import { decodeDemoSession } from './demo-auth'
import { seedDemoData } from './demo/seed'

export async function getAuthUser() {
  const cookieStore = await cookies()
  const demoSession = decodeDemoSession(cookieStore.get('apotsa_demo_session')?.value)
  if (demoSession) {
    // Seed demo data on first demo login
    await seedDemoData()
    return demoSession
  }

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
  if (!user) redirect('/sign-in')
  return user
}

export async function requireRole(roles: string[]) {
  const user = await requireUser()
  if (!roles.includes(user.role)) redirect('/dashboard')
  return user
}
