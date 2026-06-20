'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and } from 'drizzle-orm'
import { db, businessUnits, legalEntities, branches, locations, shifts, grades, designations } from '@apotsa/db'
import { requireRole } from '@apotsa/auth'

const HR_MANAGERS = ['admin', 'hr_admin']

export async function createBusinessUnit(name: string, code?: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  await db.insert(businessUnits).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    code: code?.trim() || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteBusinessUnit(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(businessUnits).where(and(eq(businessUnits.id, id), eq(businessUnits.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createLegalEntity(name: string, gstin?: string, pan?: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  await db.insert(legalEntities).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    gstin: gstin?.trim() || null,
    pan: pan?.trim() || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteLegalEntity(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(legalEntities).where(and(eq(legalEntities.id, id), eq(legalEntities.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createBranch(name: string, city?: string, state?: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  await db.insert(branches).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    city: city?.trim() || null,
    state: state?.trim() || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteBranch(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(branches).where(and(eq(branches.id, id), eq(branches.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createLocation(input: {
  name: string
  branchId?: string | null
  latitude: number
  longitude: number
  radiusMeters?: number
}) {
  const actor = await requireRole(HR_MANAGERS)
  if (!input.name.trim()) throw new Error('Name is required')
  if (!Number.isFinite(input.latitude) || !Number.isFinite(input.longitude)) {
    throw new Error('Valid latitude/longitude are required')
  }
  await db.insert(locations).values({
    id: createId(),
    companyId: actor.companyId,
    branchId: input.branchId || null,
    name: input.name.trim(),
    latitude: input.latitude,
    longitude: input.longitude,
    radiusMeters: input.radiusMeters ?? 150,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteLocation(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(locations).where(and(eq(locations.id, id), eq(locations.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createShift(input: {
  name: string
  startTime: string
  endTime: string
  gracePeriodMinutes?: number
  weeklyOffDays?: number[]
}) {
  const actor = await requireRole(HR_MANAGERS)
  if (!input.name.trim()) throw new Error('Name is required')
  if (!input.startTime || !input.endTime) throw new Error('Start and end time are required')
  await db.insert(shifts).values({
    id: createId(),
    companyId: actor.companyId,
    name: input.name.trim(),
    startTime: input.startTime,
    endTime: input.endTime,
    gracePeriodMinutes: input.gracePeriodMinutes ?? 15,
    weeklyOffDays: input.weeklyOffDays ?? [0, 6],
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteShift(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(shifts).where(and(eq(shifts.id, id), eq(shifts.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createGrade(name: string, rank?: number) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  await db.insert(grades).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    rank: rank ?? 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteGrade(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(grades).where(and(eq(grades.id, id), eq(grades.companyId, actor.companyId)))
  revalidatePath('/org')
}

export async function createDesignation(name: string, gradeId?: string | null) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  await db.insert(designations).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    gradeId: gradeId || null,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/org')
}

export async function deleteDesignation(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(designations).where(and(eq(designations.id, id), eq(designations.companyId, actor.companyId)))
  revalidatePath('/org')
}
