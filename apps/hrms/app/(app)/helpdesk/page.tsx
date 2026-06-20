import { redirect } from 'next/navigation'
import { requireUser } from '@apotsa/auth'
import { db, helpdeskTickets, helpdeskComments, users } from '@apotsa/db'
import { eq, and, or, desc } from 'drizzle-orm'
import { getModuleConfig } from '@/lib/module-config'
import { HelpdeskClient } from './HelpdeskClient'

export default async function HelpdeskPage() {
  const user = await requireUser()
  const moduleConfig = await getModuleConfig(user.companyId)
  if (!moduleConfig.helpdeskEnabled) redirect('/dashboard')
  const canManage = user.role === 'admin' || user.role === 'hr_admin'

  let tickets: Array<{
    id: string
    subject: string
    description: string
    category: string
    status: string
    userName: string
    assignedToName: string | null
    createdAt: Date
  }> = []
  let employeeOptions: Array<{ id: string; name: string }> = []
  let comments: Record<string, Array<{ id: string; userName: string; body: string; createdAt: Date }>> = {}

  try {
    const rows = await db
      .select({
        id: helpdeskTickets.id,
        subject: helpdeskTickets.subject,
        description: helpdeskTickets.description,
        category: helpdeskTickets.category,
        status: helpdeskTickets.status,
        userId: helpdeskTickets.userId,
        assignedToId: helpdeskTickets.assignedToId,
        createdAt: helpdeskTickets.createdAt,
      })
      .from(helpdeskTickets)
      .where(
        canManage
          ? eq(helpdeskTickets.companyId, user.companyId)
          : and(eq(helpdeskTickets.companyId, user.companyId), or(eq(helpdeskTickets.userId, user.id), eq(helpdeskTickets.assignedToId, user.id)))
      )
      .orderBy(desc(helpdeskTickets.createdAt))

    const nameRows = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.companyId, user.companyId))
    const nameById = new Map(nameRows.map((n) => [n.id, n.name]))

    tickets = rows.map((r) => ({
      id: r.id,
      subject: r.subject,
      description: r.description,
      category: r.category,
      status: r.status,
      userName: nameById.get(r.userId) ?? '—',
      assignedToName: r.assignedToId ? nameById.get(r.assignedToId) ?? null : null,
      createdAt: r.createdAt,
    }))

    if (canManage) employeeOptions = nameRows

    if (tickets.length > 0) {
      const commentRows = await db
        .select({ id: helpdeskComments.id, ticketId: helpdeskComments.ticketId, userId: helpdeskComments.userId, body: helpdeskComments.body, createdAt: helpdeskComments.createdAt })
        .from(helpdeskComments)
        .where(or(...tickets.map((t) => eq(helpdeskComments.ticketId, t.id))))
        .orderBy(helpdeskComments.createdAt)

      comments = {}
      for (const c of commentRows) {
        if (!comments[c.ticketId]) comments[c.ticketId] = []
        comments[c.ticketId].push({ id: c.id, userName: nameById.get(c.userId) ?? '—', body: c.body, createdAt: c.createdAt })
      }
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Helpdesk</h1>
        <p className="text-stone-500 mt-1 text-sm">Raise a ticket for IT, HR, or facilities issues.</p>
      </div>
      <HelpdeskClient tickets={tickets} comments={comments} canManage={canManage} employeeOptions={employeeOptions} />
    </div>
  )
}
