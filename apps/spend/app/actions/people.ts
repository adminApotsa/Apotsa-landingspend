'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { invites, users } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { requireRole } from '@/lib/auth'
import { logAudit } from '@/lib/audit'
import { sendInviteEmail } from '@/lib/email/send'
import { z } from 'zod'
import { randomBytes } from 'crypto'

const InviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['employee', 'department_head', 'finance_manager', 'admin']),
  departmentId: z.string().optional().nullable(),
})

async function createInviteForCompany({
  companyId,
  invitedById,
  email,
  role,
  departmentId,
  companyName,
  inviterName,
}: {
  companyId: string
  invitedById: string
  email: string
  role: 'employee' | 'department_head' | 'finance_manager' | 'admin' | 'hr_admin'
  departmentId: string | null
  companyName: string
  inviterName: string
}) {
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  // Invite acceptance lives on the hub — link there, not at the spend origin.
  const inviteUrl = `${process.env.NEXT_PUBLIC_HUB_URL}/invite/${token}`

  await db.insert(invites).values({
    id: createId(),
    companyId,
    email,
    role,
    departmentId,
    invitedById,
    token,
    expiresAt,
    createdAt: new Date(),
  })

  const emailSent = await sendInviteEmail({
    to: email,
    companyName,
    inviterName,
    role,
    inviteUrl,
  })

  return { token, inviteUrl, emailSent }
}

export async function invitePerson(data: z.infer<typeof InviteSchema>) {
  const actor = await requireRole(['admin'])
  const parsed = InviteSchema.parse(data)

  const { token, inviteUrl, emailSent } = await createInviteForCompany({
    companyId: actor.companyId,
    invitedById: actor.id,
    email: parsed.email,
    role: parsed.role,
    departmentId: parsed.departmentId ?? null,
    companyName: actor.company?.name ?? 'Your company',
    inviterName: actor.name,
  })

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'invite.create',
    entityType: 'invite',
    entityId: token,
    metadata: { email: parsed.email, role: parsed.role },
  })

  revalidatePath('/people')

  return { token, inviteUrl, emailSent }
}

export async function resendInvite(inviteId: string) {
  const actor = await requireRole(['admin'])

  const [existingInvite] = await db
    .select()
    .from(invites)
    .where(and(eq(invites.id, inviteId), eq(invites.companyId, actor.companyId)))
    .limit(1)

  if (!existingInvite) throw new Error('Invite not found')

  const { inviteUrl, emailSent } = await createInviteForCompany({
    companyId: actor.companyId,
    invitedById: actor.id,
    email: existingInvite.email,
    role: existingInvite.role,
    departmentId: existingInvite.departmentId ?? null,
    companyName: actor.company?.name ?? 'Your company',
    inviterName: actor.name,
  })

  await db
    .update(invites)
    .set({ revokedAt: new Date() })
    .where(eq(invites.id, inviteId))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'invite.resend',
    entityType: 'invite',
    entityId: inviteId,
    metadata: { email: existingInvite.email, role: existingInvite.role, inviteUrl },
  })

  revalidatePath('/people')

  return { inviteUrl, emailSent }
}

export async function cancelInvite(inviteId: string) {
  const actor = await requireRole(['admin'])

  const [existingInvite] = await db
    .select()
    .from(invites)
    .where(and(eq(invites.id, inviteId), eq(invites.companyId, actor.companyId)))
    .limit(1)

  if (!existingInvite) throw new Error('Invite not found')

  await db
    .update(invites)
    .set({ revokedAt: new Date() })
    .where(eq(invites.id, inviteId))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'invite.cancel',
    entityType: 'invite',
    entityId: inviteId,
    metadata: { email: existingInvite.email, role: existingInvite.role },
  })

  revalidatePath('/people')
}

export async function updatePersonRole(userId: string, role: string) {
  const actor = await requireRole(['admin'])

  const validRoles = ['employee', 'department_head', 'finance_manager', 'admin']
  if (!validRoles.includes(role)) throw new Error('Invalid role')

  const [targetUser] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, actor.companyId)))
    .limit(1)

  if (!targetUser) throw new Error('User not found')
  if (targetUser.id === actor.id) throw new Error('Cannot change your own role')

  await db
    .update(users)
    .set({ role: role as 'employee' | 'department_head' | 'finance_manager' | 'admin', updatedAt: new Date() })
    .where(eq(users.id, userId))

  revalidatePath('/people')
}

export async function removePerson(userId: string) {
  const actor = await requireRole(['admin'])

  const [targetUser] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, userId), eq(users.companyId, actor.companyId)))
    .limit(1)

  if (!targetUser) throw new Error('User not found')
  if (targetUser.id === actor.id) throw new Error('Cannot remove yourself')

  await db
    .update(users)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'user.remove',
    entityType: 'user',
    entityId: userId,
  })

  revalidatePath('/people')
}
