'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and } from 'drizzle-orm'
import { db, helpdeskTickets, helpdeskComments, users } from '@apotsa/db'
import { requireUser, requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'
import { getModuleConfig } from '@/lib/module-config'

const HR_MANAGERS = ['admin', 'hr_admin']

export async function createTicket(input: { category: string; subject: string; description: string }) {
  const actor = await requireUser()
  if (!(await getModuleConfig(actor.companyId)).helpdeskEnabled) throw new Error('Helpdesk is disabled for your company')
  if (!input.subject.trim() || !input.description.trim()) throw new Error('Subject and description are required')

  const id = createId()
  await db.insert(helpdeskTickets).values({
    id,
    companyId: actor.companyId,
    userId: actor.id,
    category: input.category || 'general',
    subject: input.subject.trim(),
    description: input.description.trim(),
    status: 'open',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  const hrManagers = await db.select({ id: users.id, role: users.role }).from(users).where(eq(users.companyId, actor.companyId))
  for (const m of hrManagers) {
    if (HR_MANAGERS.includes(m.role)) {
      await notify({ userId: m.id, type: 'helpdesk.ticket', title: 'New helpdesk ticket', body: `${actor.name}: ${input.subject}`, link: '/helpdesk' })
    }
  }

  revalidatePath('/helpdesk')
  return { id }
}

export async function addComment(ticketId: string, body: string) {
  const actor = await requireUser()
  if (!body.trim()) throw new Error('Comment cannot be empty')

  const [ticket] = await db.select().from(helpdeskTickets).where(eq(helpdeskTickets.id, ticketId)).limit(1)
  if (!ticket || ticket.companyId !== actor.companyId) throw new Error('Ticket not found')

  const isParty = ticket.userId === actor.id || ticket.assignedToId === actor.id
  if (!isParty && !HR_MANAGERS.includes(actor.role)) throw new Error('Not authorized to comment on this ticket')

  await db.insert(helpdeskComments).values({ id: createId(), ticketId, userId: actor.id, body: body.trim(), createdAt: new Date() })

  const notifyTarget = ticket.userId === actor.id ? ticket.assignedToId : ticket.userId
  if (notifyTarget) {
    await notify({ userId: notifyTarget, type: 'helpdesk.comment', title: 'New comment on your ticket', body: `${actor.name} commented on "${ticket.subject}"`, link: '/helpdesk' })
  }

  revalidatePath('/helpdesk')
}

export async function updateTicketStatus(ticketId: string, status: 'open' | 'in_progress' | 'resolved' | 'closed') {
  const actor = await requireUser()

  const [ticket] = await db.select().from(helpdeskTickets).where(eq(helpdeskTickets.id, ticketId)).limit(1)
  if (!ticket || ticket.companyId !== actor.companyId) throw new Error('Ticket not found')
  if (ticket.assignedToId !== actor.id && !HR_MANAGERS.includes(actor.role)) throw new Error('Not authorized to update this ticket')

  await db
    .update(helpdeskTickets)
    .set({ status, resolvedAt: status === 'resolved' || status === 'closed' ? new Date() : null, updatedAt: new Date() })
    .where(eq(helpdeskTickets.id, ticketId))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'helpdesk.status_update', entityType: 'helpdesk_ticket', entityId: ticketId, metadata: { status } })
  await notify({ userId: ticket.userId, type: 'helpdesk.ticket', title: 'Ticket status updated', body: `"${ticket.subject}" is now ${status}.`, link: '/helpdesk' })

  revalidatePath('/helpdesk')
}

export async function assignTicket(ticketId: string, assignedToId: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [ticket] = await db.select().from(helpdeskTickets).where(and(eq(helpdeskTickets.id, ticketId), eq(helpdeskTickets.companyId, actor.companyId))).limit(1)
  if (!ticket) throw new Error('Ticket not found')

  await db.update(helpdeskTickets).set({ assignedToId, status: 'in_progress', updatedAt: new Date() }).where(eq(helpdeskTickets.id, ticketId))

  await notify({ userId: assignedToId, type: 'helpdesk.ticket', title: 'Ticket assigned to you', body: ticket.subject, link: '/helpdesk' })

  revalidatePath('/helpdesk')
}
