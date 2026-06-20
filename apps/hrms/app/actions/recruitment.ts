'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and } from 'drizzle-orm'
import { db, jobPostings, candidates } from '@apotsa/db'
import { requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { getModuleConfig } from '@/lib/module-config'

const HR_MANAGERS = ['admin', 'hr_admin']
const STAGES = ['sourced', 'screening', 'interview', 'offer', 'hired', 'rejected'] as const
type Stage = typeof STAGES[number]

export async function createJobPosting(title: string, departmentId: string | undefined, description: string | undefined) {
  const actor = await requireRole(HR_MANAGERS)
  if (!(await getModuleConfig(actor.companyId)).recruitmentEnabled) throw new Error('Recruitment is disabled for your company')
  if (!title.trim()) throw new Error('Title is required')

  const id = createId()
  await db.insert(jobPostings).values({
    id,
    companyId: actor.companyId,
    title: title.trim(),
    departmentId: departmentId || null,
    description: description?.trim() || null,
    status: 'open',
    createdById: actor.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'job_posting.create', entityType: 'job_posting', entityId: id })
  revalidatePath('/recruitment')
  return { id }
}

export async function closeJobPosting(id: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [posting] = await db.select().from(jobPostings).where(and(eq(jobPostings.id, id), eq(jobPostings.companyId, actor.companyId))).limit(1)
  if (!posting) throw new Error('Job posting not found')

  await db.update(jobPostings).set({ status: 'closed', updatedAt: new Date() }).where(eq(jobPostings.id, id))
  revalidatePath('/recruitment')
}

export async function reopenJobPosting(id: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [posting] = await db.select().from(jobPostings).where(and(eq(jobPostings.id, id), eq(jobPostings.companyId, actor.companyId))).limit(1)
  if (!posting) throw new Error('Job posting not found')

  await db.update(jobPostings).set({ status: 'open', updatedAt: new Date() }).where(eq(jobPostings.id, id))
  revalidatePath('/recruitment')
}

export async function addCandidate(input: { jobPostingId: string; name: string; email: string; phone?: string; notes?: string }) {
  const actor = await requireRole(HR_MANAGERS)
  if (!(await getModuleConfig(actor.companyId)).recruitmentEnabled) throw new Error('Recruitment is disabled for your company')
  if (!input.name.trim() || !input.email.trim()) throw new Error('Name and email are required')

  const [posting] = await db.select().from(jobPostings).where(and(eq(jobPostings.id, input.jobPostingId), eq(jobPostings.companyId, actor.companyId))).limit(1)
  if (!posting) throw new Error('Job posting not found')

  const id = createId()
  await db.insert(candidates).values({
    id,
    companyId: actor.companyId,
    jobPostingId: input.jobPostingId,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone?.trim() || null,
    notes: input.notes?.trim() || null,
    stage: 'sourced',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  revalidatePath('/recruitment')
  return { id }
}

export async function updateCandidateStage(id: string, stage: Stage) {
  const actor = await requireRole(HR_MANAGERS)
  if (!STAGES.includes(stage)) throw new Error('Invalid stage')

  const [candidate] = await db.select().from(candidates).where(and(eq(candidates.id, id), eq(candidates.companyId, actor.companyId))).limit(1)
  if (!candidate) throw new Error('Candidate not found')

  await db.update(candidates).set({ stage, updatedAt: new Date() }).where(eq(candidates.id, id))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'candidate.stage_update', entityType: 'candidate', entityId: id, metadata: { stage } })
  revalidatePath('/recruitment')
}
