'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { expenses, approvals, reimbursements, users, policies } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { requireRole } from '@/lib/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'

export async function approveExpense(expenseId: string, comment?: string) {
  const user = await requireRole(['admin', 'finance_manager', 'department_head'])

  const [expense] = await db
    .select()
    .from(expenses)
    .where(eq(expenses.id, expenseId))
    .limit(1)

  if (!expense || expense.companyId !== user.companyId) {
    throw new Error('Expense not found')
  }

  // Separation of duties: nobody approves their own expense.
  if (expense.submittedById === user.id) {
    throw new Error('You cannot approve your own expense')
  }

  if (expense.currentApproverId !== user.id && user.role !== 'admin' && user.role !== 'finance_manager') {
    throw new Error('Not authorized to approve this expense')
  }

  const level = expense.status === 'pending_l1' ? 1 : 2

  // Check if needs L2 approval
  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.companyId, user.companyId))
    .limit(1)

  let newStatus: 'pending_l2' | 'approved' = 'approved'
  let nextApproverId: string | null = null

  if (level === 1 && policy && expense.amountPaise >= policy.l1ThresholdPaise) {
    newStatus = 'pending_l2'
    // Find finance manager
    const [fm] = await db
      .select()
      .from(users)
      .where(and(eq(users.companyId, user.companyId), eq(users.role, 'finance_manager')))
      .limit(1)
    if (fm) {
      nextApproverId = fm.id
    } else {
      // Fall back to admin
      const [admin] = await db
        .select()
        .from(users)
        .where(and(eq(users.companyId, user.companyId), eq(users.role, 'admin')))
        .limit(1)
      nextApproverId = admin?.id ?? null
      newStatus = 'approved'
    }
  }

  await db.insert(approvals).values({
    id: createId(),
    expenseId,
    approverId: user.id,
    level,
    action: 'approved',
    comment: comment ?? null,
    createdAt: new Date(),
  })

  await db
    .update(expenses)
    .set({
      status: newStatus,
      currentApproverId: nextApproverId,
      updatedAt: new Date(),
    })
    .where(eq(expenses.id, expenseId))

  // If fully approved, queue reimbursement
  if (newStatus === 'approved') {
    await db.insert(reimbursements).values({
      id: createId(),
      expenseId,
      userId: expense.submittedById,
      amountPaise: expense.amountPaise,
      status: 'queued',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    await notify({
      userId: expense.submittedById,
      type: 'expense_approved',
      title: 'Expense approved',
      body: `Your expense for ${expense.vendor} has been approved. Reimbursement queued.`,
      link: `/expenses`,
    })
  } else if (nextApproverId) {
    await notify({
      userId: nextApproverId,
      type: 'expense_submitted',
      title: 'Expense needs final approval',
      body: `Expense for ${expense.vendor} (₹${(expense.amountPaise / 100).toLocaleString('en-IN')}) needs your approval.`,
      link: `/approvals`,
    })
  }

  await logAudit({
    companyId: user.companyId,
    actorId: user.id,
    action: 'expense.approve',
    entityType: 'expense',
    entityId: expenseId,
    metadata: { level, comment },
  })

  revalidatePath('/approvals')
  revalidatePath('/expenses')
}

export async function rejectExpense(expenseId: string, reason: string) {
  const user = await requireRole(['admin', 'finance_manager', 'department_head'])

  const [expense] = await db
    .select()
    .from(expenses)
    .where(eq(expenses.id, expenseId))
    .limit(1)

  if (!expense || expense.companyId !== user.companyId) {
    throw new Error('Expense not found')
  }

  const level = expense.status === 'pending_l1' ? 1 : 2

  await db.insert(approvals).values({
    id: createId(),
    expenseId,
    approverId: user.id,
    level,
    action: 'rejected',
    comment: reason,
    createdAt: new Date(),
  })

  await db
    .update(expenses)
    .set({
      status: 'rejected',
      rejectionReason: reason,
      currentApproverId: null,
      updatedAt: new Date(),
    })
    .where(eq(expenses.id, expenseId))

  await notify({
    userId: expense.submittedById,
    type: 'expense_rejected',
    title: 'Expense rejected',
    body: `Your expense for ${expense.vendor} was rejected: ${reason}`,
    link: `/expenses`,
  })

  await logAudit({
    companyId: user.companyId,
    actorId: user.id,
    action: 'expense.reject',
    entityType: 'expense',
    entityId: expenseId,
    metadata: { level, reason },
  })

  revalidatePath('/approvals')
  revalidatePath('/expenses')
}
