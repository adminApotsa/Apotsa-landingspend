'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and, or } from 'drizzle-orm'
import { db, employeeProfiles, performanceReviewCycles, performanceReviews, users } from '@apotsa/db'
import { requireUser, requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'

const HR_MANAGERS = ['admin', 'hr_admin']

// ─── Probation ────────────────────────────────────────────────────────────────

export async function confirmProbation(userId: string, confirmationDate: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [profile] = await db
    .select()
    .from(employeeProfiles)
    .where(and(eq(employeeProfiles.userId, userId), eq(employeeProfiles.companyId, actor.companyId)))
    .limit(1)
  if (!profile) throw new Error('Employee not found')

  await db.update(employeeProfiles).set({ confirmationDate, updatedAt: new Date() }).where(eq(employeeProfiles.id, profile.id))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'probation.confirm', entityType: 'employee_profile', entityId: userId })
  await notify({ userId, type: 'probation.confirmed', title: 'Probation confirmed', body: 'Your probation period has been confirmed. Congratulations!', link: `/people/${userId}` })

  revalidatePath('/hr-ops')
}

export async function extendProbation(userId: string, newProbationEndDate: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [profile] = await db
    .select()
    .from(employeeProfiles)
    .where(and(eq(employeeProfiles.userId, userId), eq(employeeProfiles.companyId, actor.companyId)))
    .limit(1)
  if (!profile) throw new Error('Employee not found')

  await db.update(employeeProfiles).set({ probationEndDate: newProbationEndDate, updatedAt: new Date() }).where(eq(employeeProfiles.id, profile.id))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'probation.extend', entityType: 'employee_profile', entityId: userId, metadata: { newProbationEndDate } })
  await notify({ userId, type: 'probation.extended', title: 'Probation extended', body: `Your probation period has been extended to ${newProbationEndDate}.`, link: `/people/${userId}` })

  revalidatePath('/hr-ops')
}

// ─── Performance ──────────────────────────────────────────────────────────────

export async function createReviewCycle(name: string, startDate: string, endDate: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim()) throw new Error('Name is required')
  const id = createId()
  await db.insert(performanceReviewCycles).values({ id, companyId: actor.companyId, name: name.trim(), startDate, endDate, status: 'open', createdAt: new Date() })
  revalidatePath('/hr-ops')
  return { id }
}

export async function closeReviewCycle(id: string) {
  const actor = await requireRole(HR_MANAGERS)
  await db.update(performanceReviewCycles).set({ status: 'closed' }).where(and(eq(performanceReviewCycles.id, id), eq(performanceReviewCycles.companyId, actor.companyId)))
  revalidatePath('/hr-ops')
}

export async function createReview(cycleId: string, userId: string, reviewerId: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [cycle] = await db.select({ id: performanceReviewCycles.id }).from(performanceReviewCycles).where(and(eq(performanceReviewCycles.id, cycleId), eq(performanceReviewCycles.companyId, actor.companyId))).limit(1)
  if (!cycle) throw new Error('Review cycle not found')

  const companyUsers = await db.select({ id: users.id }).from(users).where(and(eq(users.companyId, actor.companyId), or(eq(users.id, userId), eq(users.id, reviewerId)))).limit(2)
  if (!companyUsers.some((u) => u.id === userId)) throw new Error('Employee not found')
  if (!companyUsers.some((u) => u.id === reviewerId)) throw new Error('Reviewer not found')

  const existing = await db
    .select({ id: performanceReviews.id })
    .from(performanceReviews)
    .where(and(eq(performanceReviews.companyId, actor.companyId), eq(performanceReviews.cycleId, cycleId), eq(performanceReviews.userId, userId)))
    .limit(1)
  if (existing[0]) throw new Error('A review already exists for this employee in this cycle')

  const id = createId()
  await db.insert(performanceReviews).values({
    id, companyId: actor.companyId, cycleId, userId, reviewerId, status: 'draft', createdAt: new Date(), updatedAt: new Date(),
  })

  await notify({ userId: reviewerId, type: 'performance.review', title: 'Performance review assigned', body: 'You have a performance review to complete.', link: '/hr-ops' })

  revalidatePath('/hr-ops')
  return { id }
}

export async function submitReview(id: string, input: { rating: number; strengths?: string; improvements?: string }) {
  const actor = await requireUser()

  const [review] = await db.select().from(performanceReviews).where(eq(performanceReviews.id, id)).limit(1)
  if (!review || review.companyId !== actor.companyId) throw new Error('Review not found')
  if (review.reviewerId !== actor.id && !HR_MANAGERS.includes(actor.role)) throw new Error('Only the assigned reviewer can submit this review')
  if (review.status !== 'draft') throw new Error('Review already submitted')
  if (input.rating < 1 || input.rating > 5) throw new Error('Rating must be between 1 and 5')

  await db
    .update(performanceReviews)
    .set({ rating: input.rating, strengths: input.strengths ?? null, improvements: input.improvements ?? null, status: 'submitted', submittedAt: new Date(), updatedAt: new Date() })
    .where(eq(performanceReviews.id, id))

  await notify({ userId: review.userId, type: 'performance.review', title: 'Performance review ready', body: 'Your performance review is ready to acknowledge.', link: '/hr-ops' })

  revalidatePath('/hr-ops')
}

export async function acknowledgeReview(id: string) {
  const actor = await requireUser()

  const [review] = await db.select().from(performanceReviews).where(eq(performanceReviews.id, id)).limit(1)
  if (!review || review.companyId !== actor.companyId || review.userId !== actor.id) throw new Error('Review not found')
  if (review.status !== 'submitted') throw new Error('Nothing to acknowledge yet')

  await db.update(performanceReviews).set({ status: 'acknowledged', acknowledgedAt: new Date(), updatedAt: new Date() }).where(eq(performanceReviews.id, id))

  revalidatePath('/hr-ops')
}
