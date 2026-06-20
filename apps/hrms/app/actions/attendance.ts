'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and, isNull } from 'drizzle-orm'
import { db, attendance, attendanceRegularizations, locations, users } from '@apotsa/db'
import { requireUser, requireRole } from '@apotsa/auth'
import { findMatchingLocation } from '@/lib/geofence'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'

const HR_MANAGERS = ['admin', 'hr_admin']

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

async function matchLocationOrThrow(companyId: string, latitude: number, longitude: number) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('Location is required to clock in/out')
  }
  const companyLocations = await db.select().from(locations).where(eq(locations.companyId, companyId))
  if (companyLocations.length === 0) {
    throw new Error('No registered office locations — ask HR to add one under Org Structure → Locations')
  }
  const match = findMatchingLocation(companyLocations, latitude, longitude)
  if (!match) {
    throw new Error('You are not within range of a registered office location')
  }
  return match
}

async function notifyHrManagers(companyId: string, title: string, body: string, link?: string) {
  const hrManagers = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(and(eq(users.companyId, companyId), isNull(users.deletedAt)))
  for (const m of hrManagers) {
    if (HR_MANAGERS.includes(m.role)) {
      await notify({ userId: m.id, type: 'attendance.regularization', title, body, link })
    }
  }
}

export async function clockIn(latitude: number, longitude: number) {
  const actor = await requireUser()
  const date = todayStr()
  const match = await matchLocationOrThrow(actor.companyId, latitude, longitude)

  const [existing] = await db
    .select()
    .from(attendance)
    .where(and(eq(attendance.userId, actor.id), eq(attendance.date, date)))
    .limit(1)

  if (existing?.checkInAt) throw new Error('Already clocked in today')

  if (existing) {
    await db
      .update(attendance)
      .set({ checkInAt: new Date(), checkInLatitude: latitude, checkInLongitude: longitude, checkInLocationId: match.id, updatedAt: new Date() })
      .where(eq(attendance.id, existing.id))
  } else {
    await db.insert(attendance).values({
      id: createId(),
      companyId: actor.companyId,
      userId: actor.id,
      date,
      checkInAt: new Date(),
      checkInLatitude: latitude,
      checkInLongitude: longitude,
      checkInLocationId: match.id,
      status: 'present',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  revalidatePath('/attendance')
}

export async function clockOut(latitude: number, longitude: number) {
  const actor = await requireUser()
  const date = todayStr()
  const match = await matchLocationOrThrow(actor.companyId, latitude, longitude)

  const [existing] = await db
    .select()
    .from(attendance)
    .where(and(eq(attendance.userId, actor.id), eq(attendance.date, date)))
    .limit(1)

  if (!existing?.checkInAt) throw new Error('You have not clocked in today')
  if (existing.checkOutAt) throw new Error('Already clocked out today')

  const checkOutAt = new Date()
  const workedMinutes = Math.round((checkOutAt.getTime() - new Date(existing.checkInAt).getTime()) / 60000)

  await db
    .update(attendance)
    .set({
      checkOutAt,
      checkOutLatitude: latitude,
      checkOutLongitude: longitude,
      checkOutLocationId: match.id,
      workedMinutes,
      status: workedMinutes < 240 ? 'half_day' : 'present',
      updatedAt: new Date(),
    })
    .where(eq(attendance.id, existing.id))

  revalidatePath('/attendance')
}

export async function requestRegularization(input: {
  date: string
  requestedCheckInAt?: string | null
  requestedCheckOutAt?: string | null
  reason: string
}) {
  const actor = await requireUser()
  if (!input.reason?.trim()) throw new Error('A reason is required')
  if (!input.date) throw new Error('Date is required')

  const [existingAttendance] = await db
    .select({ id: attendance.id })
    .from(attendance)
    .where(and(eq(attendance.userId, actor.id), eq(attendance.date, input.date)))
    .limit(1)

  const id = createId()
  await db.insert(attendanceRegularizations).values({
    id,
    companyId: actor.companyId,
    userId: actor.id,
    attendanceId: existingAttendance?.id ?? null,
    date: input.date,
    requestedCheckInAt: input.requestedCheckInAt ? new Date(input.requestedCheckInAt) : null,
    requestedCheckOutAt: input.requestedCheckOutAt ? new Date(input.requestedCheckOutAt) : null,
    reason: input.reason.trim(),
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await notifyHrManagers(
    actor.companyId,
    'Attendance regularization request',
    `${actor.name} requested a correction for ${input.date}.`,
    '/attendance'
  )

  revalidatePath('/attendance')
}

export async function reviewRegularization(id: string, action: 'approved' | 'rejected', comment?: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [request] = await db
    .select()
    .from(attendanceRegularizations)
    .where(and(eq(attendanceRegularizations.id, id), eq(attendanceRegularizations.companyId, actor.companyId)))
    .limit(1)
  if (!request) throw new Error('Request not found')
  if (request.status !== 'pending') throw new Error('Already reviewed')

  await db
    .update(attendanceRegularizations)
    .set({ status: action, reviewedById: actor.id, reviewedAt: new Date(), reviewComment: comment ?? null, updatedAt: new Date() })
    .where(eq(attendanceRegularizations.id, id))

  if (action === 'approved') {
    const [existing] = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, request.userId), eq(attendance.date, request.date)))
      .limit(1)

    const checkInAt = request.requestedCheckInAt ?? existing?.checkInAt ?? null
    const checkOutAt = request.requestedCheckOutAt ?? existing?.checkOutAt ?? null
    const workedMinutes = checkInAt && checkOutAt ? Math.round((new Date(checkOutAt).getTime() - new Date(checkInAt).getTime()) / 60000) : null

    if (existing) {
      await db
        .update(attendance)
        .set({ checkInAt, checkOutAt, workedMinutes, isRegularized: true, status: 'present', updatedAt: new Date() })
        .where(eq(attendance.id, existing.id))
    } else {
      await db.insert(attendance).values({
        id: createId(),
        companyId: request.companyId,
        userId: request.userId,
        date: request.date,
        checkInAt,
        checkOutAt,
        workedMinutes,
        isRegularized: true,
        status: 'present',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }
  }

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: `attendance.regularization.${action}`,
    entityType: 'attendance_regularization',
    entityId: id,
  })

  await notify({
    userId: request.userId,
    type: 'attendance.regularization',
    title: `Regularization ${action}`,
    body: `Your attendance correction for ${request.date} was ${action}.`,
    link: '/attendance',
  })

  revalidatePath('/attendance')
}
