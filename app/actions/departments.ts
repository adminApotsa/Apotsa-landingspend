'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { departments } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { requireRole } from '@/lib/auth'

export async function createDepartment(name: string, monthlyBudgetRupees: number) {
  const user = await requireRole(['admin'])

  if (!name.trim()) throw new Error('Department name is required')

  await db.insert(departments).values({
    id: createId(),
    companyId: user.companyId,
    name: name.trim(),
    monthlyBudgetPaise: Math.round(monthlyBudgetRupees * 100),
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  revalidatePath('/departments')
}

export async function updateDepartment(id: string, name: string, monthlyBudgetRupees: number) {
  const user = await requireRole(['admin'])

  const [dept] = await db
    .select()
    .from(departments)
    .where(and(eq(departments.id, id), eq(departments.companyId, user.companyId)))
    .limit(1)

  if (!dept) throw new Error('Department not found')

  await db
    .update(departments)
    .set({
      name: name.trim(),
      monthlyBudgetPaise: Math.round(monthlyBudgetRupees * 100),
      updatedAt: new Date(),
    })
    .where(eq(departments.id, id))

  revalidatePath('/departments')
}

export async function deleteDepartment(id: string) {
  const user = await requireRole(['admin'])

  const [dept] = await db
    .select()
    .from(departments)
    .where(and(eq(departments.id, id), eq(departments.companyId, user.companyId)))
    .limit(1)

  if (!dept) throw new Error('Department not found')

  await db.delete(departments).where(eq(departments.id, id))

  revalidatePath('/departments')
}
