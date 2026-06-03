'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { reimbursements, expenses, users } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { requireRole } from '@/lib/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'
import { getOrCreateBeneficiary, createTransfer } from '@/lib/cashfree'

export async function processPayout(reimbursementId: string) {
  const actor = await requireRole(['admin', 'finance_manager'])

  const [reimbursement] = await db
    .select()
    .from(reimbursements)
    .where(eq(reimbursements.id, reimbursementId))
    .limit(1)

  if (!reimbursement) throw new Error('Reimbursement not found')

  const [expense] = await db
    .select()
    .from(expenses)
    .where(eq(expenses.id, reimbursement.expenseId))
    .limit(1)

  // Tenant isolation: the reimbursement must belong to the actor's company.
  if (!expense || expense.companyId !== actor.companyId) {
    throw new Error('Reimbursement not found')
  }

  const [employee] = await db
    .select()
    .from(users)
    .where(eq(users.id, reimbursement.userId))
    .limit(1)

  if (!employee) throw new Error('Employee not found')

  // Atomically claim the payout (queued -> processing). If no row is updated,
  // another request already claimed it — prevents double payouts under concurrency.
  const claimed = await db
    .update(reimbursements)
    .set({ status: 'processing', updatedAt: new Date() })
    .where(and(eq(reimbursements.id, reimbursementId), eq(reimbursements.status, 'queued')))
    .returning({ id: reimbursements.id })

  if (claimed.length === 0) throw new Error('Already processed')

  try {
    const beneId = await getOrCreateBeneficiary(employee)

    const { transferId, status } = await createTransfer({
      beneId,
      amountPaise: reimbursement.amountPaise,
      transferId: reimbursement.id,
      remarks: `Reimbursement: ${expense.vendor}`,
    })

    await db
      .update(reimbursements)
      .set({
        status: 'processing',
        cashfreeTransferId: transferId,
        updatedAt: new Date(),
      })
      .where(eq(reimbursements.id, reimbursementId))

    await notify({
      userId: reimbursement.userId,
      type: 'reimbursement_processing',
      title: 'Reimbursement processing',
      body: `₹${(reimbursement.amountPaise / 100).toLocaleString('en-IN')} is being transferred to your account.`,
      link: `/reimbursements`,
    })

    await logAudit({
      companyId: expense.companyId,
      actorId: actor.id,
      action: 'reimbursement.process',
      entityType: 'reimbursement',
      entityId: reimbursementId,
      metadata: { transferId, status },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)

    await db
      .update(reimbursements)
      .set({
        status: 'failed',
        failureReason: message,
        updatedAt: new Date(),
      })
      .where(eq(reimbursements.id, reimbursementId))

    throw new Error(
      message.includes('not set')
        ? 'Cashfree API not configured. Add credentials to .env.local.'
        : message
    )
  }

  revalidatePath('/reimbursements')
}
