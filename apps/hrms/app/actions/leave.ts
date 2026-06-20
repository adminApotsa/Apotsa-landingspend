'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and } from 'drizzle-orm'
import { db, leaveTypes, leaveBalances, leaveRequests, holidays, users } from '@apotsa/db'
import { requireUser, requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'

const HR_MANAGERS = ['admin', 'hr_admin']

function daysBetweenInclusive(startDate: string, endDate: string): number {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diff = Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
  return diff + 1
}

async function notifyHrManagers(companyId: string, title: string, body: string, link?: string) {
  const hrManagers = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(eq(users.companyId, companyId))
  for (const m of hrManagers) {
    if (HR_MANAGERS.includes(m.role)) {
      await notify({ userId: m.id, type: 'leave.request', title, body, link })
    }
  }
}

// ─── Leave types (HR managers) ───────────────────────────────────────────────

export async function createLeaveType(input: {
  name: string
  code?: string
  annualQuotaDays: number
  carryForwardLimitDays?: number
  isPaid?: boolean
}) {
  const actor = await requireRole(HR_MANAGERS)
  if (!input.name.trim()) throw new Error('Name is required')
  await db.insert(leaveTypes).values({
    id: createId(),
    companyId: actor.companyId,
    name: input.name.trim(),
    code: input.code?.trim() || null,
    annualQuotaDays: input.annualQuotaDays,
    carryForwardLimitDays: input.carryForwardLimitDays ?? 0,
    isPaid: input.isPaid ?? true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  revalidatePath('/leave')
}

export async function deleteLeaveType(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(leaveTypes).where(and(eq(leaveTypes.id, id), eq(leaveTypes.companyId, actor.companyId)))
  revalidatePath('/leave')
}

export async function allocateLeaveBalance(input: {
  userId: string
  leaveTypeId: string
  year: number
  allocatedDays: number
  carriedForwardDays?: number
}) {
  const actor = await requireRole(HR_MANAGERS)

  const [targetUser] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, input.userId), eq(users.companyId, actor.companyId))).limit(1)
  if (!targetUser) throw new Error('Employee not found')

  const [existing] = await db
    .select()
    .from(leaveBalances)
    .where(
      and(
        eq(leaveBalances.companyId, actor.companyId),
        eq(leaveBalances.userId, input.userId),
        eq(leaveBalances.leaveTypeId, input.leaveTypeId),
        eq(leaveBalances.year, input.year)
      )
    )
    .limit(1)

  if (existing) {
    await db
      .update(leaveBalances)
      .set({ allocatedDays: input.allocatedDays, carriedForwardDays: input.carriedForwardDays ?? existing.carriedForwardDays, updatedAt: new Date() })
      .where(eq(leaveBalances.id, existing.id))
  } else {
    await db.insert(leaveBalances).values({
      id: createId(),
      companyId: actor.companyId,
      userId: input.userId,
      leaveTypeId: input.leaveTypeId,
      year: input.year,
      allocatedDays: input.allocatedDays,
      carriedForwardDays: input.carriedForwardDays ?? 0,
      usedDays: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  revalidatePath('/leave')
}

// ─── Leave requests ───────────────────────────────────────────────────────────

export async function applyLeave(input: { leaveTypeId: string; startDate: string; endDate: string; reason?: string }) {
  const actor = await requireUser()
  if (!input.leaveTypeId || !input.startDate || !input.endDate) throw new Error('Leave type and dates are required')

  const totalDays = daysBetweenInclusive(input.startDate, input.endDate)
  if (totalDays <= 0) throw new Error('End date must be on or after the start date')

  const year = new Date(input.startDate).getFullYear()
  const [balance] = await db
    .select()
    .from(leaveBalances)
    .where(and(eq(leaveBalances.userId, actor.id), eq(leaveBalances.leaveTypeId, input.leaveTypeId), eq(leaveBalances.year, year)))
    .limit(1)

  if (!balance) throw new Error('No leave balance allocated for this leave type — contact HR')
  const available = balance.allocatedDays + balance.carriedForwardDays - balance.usedDays
  if (totalDays > available) throw new Error(`Insufficient balance: ${available} day(s) available`)

  const id = createId()
  await db.insert(leaveRequests).values({
    id,
    companyId: actor.companyId,
    userId: actor.id,
    leaveTypeId: input.leaveTypeId,
    startDate: input.startDate,
    endDate: input.endDate,
    totalDays,
    reason: input.reason?.trim() || null,
    status: 'pending',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await notifyHrManagers(actor.companyId, 'Leave request', `${actor.name} applied for ${totalDays} day(s) leave.`, '/leave')

  revalidatePath('/leave')
  return { id }
}

export async function cancelLeave(id: string) {
  const actor = await requireUser()

  const [request] = await db
    .select()
    .from(leaveRequests)
    .where(and(eq(leaveRequests.id, id), eq(leaveRequests.userId, actor.id)))
    .limit(1)
  if (!request) throw new Error('Request not found')
  if (request.status !== 'pending') throw new Error('Only pending requests can be cancelled')

  await db.update(leaveRequests).set({ status: 'cancelled', updatedAt: new Date() }).where(eq(leaveRequests.id, id))
  revalidatePath('/leave')
}

export async function reviewLeave(id: string, action: 'approved' | 'rejected', comment?: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [request] = await db
    .select()
    .from(leaveRequests)
    .where(and(eq(leaveRequests.id, id), eq(leaveRequests.companyId, actor.companyId)))
    .limit(1)
  if (!request) throw new Error('Request not found')
  if (request.status !== 'pending') throw new Error('Already reviewed')

  await db
    .update(leaveRequests)
    .set({ status: action, reviewedById: actor.id, reviewedAt: new Date(), reviewComment: comment ?? null, updatedAt: new Date() })
    .where(eq(leaveRequests.id, id))

  if (action === 'approved') {
    const year = new Date(request.startDate).getFullYear()
    const [balance] = await db
      .select()
      .from(leaveBalances)
      .where(and(eq(leaveBalances.userId, request.userId), eq(leaveBalances.leaveTypeId, request.leaveTypeId), eq(leaveBalances.year, year)))
      .limit(1)
    if (balance) {
      await db
        .update(leaveBalances)
        .set({ usedDays: balance.usedDays + request.totalDays, updatedAt: new Date() })
        .where(eq(leaveBalances.id, balance.id))
    }
  }

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: `leave.${action}`,
    entityType: 'leave_request',
    entityId: id,
  })

  await notify({
    userId: request.userId,
    type: 'leave.request',
    title: `Leave ${action}`,
    body: `Your leave request for ${request.startDate} to ${request.endDate} was ${action}.`,
    link: '/leave',
  })

  revalidatePath('/leave')
}

// ─── Holidays ─────────────────────────────────────────────────────────────────

export async function createHoliday(name: string, date: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim() || !date) throw new Error('Name and date are required')
  await db.insert(holidays).values({
    id: createId(),
    companyId: actor.companyId,
    name: name.trim(),
    date,
    createdAt: new Date(),
  })
  revalidatePath('/leave')
}

export async function deleteHoliday(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.delete(holidays).where(and(eq(holidays.id, id), eq(holidays.companyId, actor.companyId)))
  revalidatePath('/leave')
}

export async function bulkImportHolidays(rows: { name: string; date: string }[]) {
  const actor = await requireRole(HR_MANAGERS)
  const results: { row: number; ok: boolean; error?: string }[] = []

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    try {
      if (!row.name?.trim() || !row.date) throw new Error('Name and date are required')
      await db.insert(holidays).values({
        id: createId(),
        companyId: actor.companyId,
        name: row.name.trim(),
        date: row.date,
        createdAt: new Date(),
      })
      results.push({ row: i + 1, ok: true })
    } catch (err) {
      results.push({ row: i + 1, ok: false, error: err instanceof Error ? err.message : 'Invalid row' })
    }
  }

  revalidatePath('/leave')
  return results
}
