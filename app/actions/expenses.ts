'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { db } from '@/lib/db'
import { expenses, policies, users, departments, reimbursements } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { requireUser } from '@/lib/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'
import { z } from 'zod'

const ExpenseSchema = z.object({
  amountPaise: z.number().int().positive(),
  category: z.string().min(1),
  vendor: z.string().min(1),
  gstin: z.string().optional().nullable(),
  gstAmountPaise: z.number().int().optional().nullable(),
  invoiceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  description: z.string().optional().nullable(),
  departmentId: z.string().min(1),
  receiptUrl: z.string().optional().nullable(),
  isDraft: z.boolean().optional(),
})

export async function submitExpense(formData: z.infer<typeof ExpenseSchema>) {
  const user = await requireUser()
  const parsed = ExpenseSchema.parse(formData)

  // Ensure the chosen department belongs to the user's company.
  const [dept] = await db
    .select({ id: departments.id })
    .from(departments)
    .where(and(eq(departments.id, parsed.departmentId), eq(departments.companyId, user.companyId)))
    .limit(1)
  if (!dept) throw new Error('Invalid department')

  // Fetch policy for this company
  const [policy] = await db
    .select()
    .from(policies)
    .where(eq(policies.companyId, user.companyId))
    .limit(1)

  const isDraft = parsed.isDraft ?? false
  let status: 'draft' | 'pending_l1' | 'approved' = 'pending_l1'
  let currentApproverId: string | null = null

  if (!isDraft && policy) {
    if (parsed.amountPaise <= policy.autoApproveLimitPaise) {
      status = 'approved'
    } else {
      status = 'pending_l1'
      // Find department head or admin as approver
      const [deptHead] = await db
        .select()
        .from(users)
        .where(
          and(
            eq(users.companyId, user.companyId),
            eq(users.departmentId, parsed.departmentId),
            eq(users.role, 'department_head')
          )
        )
        .limit(1)

      if (deptHead) {
        currentApproverId = deptHead.id
      } else {
        // Fall back to admin
        const [admin] = await db
          .select()
          .from(users)
          .where(and(eq(users.companyId, user.companyId), eq(users.role, 'admin')))
          .limit(1)
        currentApproverId = admin?.id ?? null
      }
    }
  } else if (isDraft) {
    status = 'draft'
  }

  const expenseId = createId()

  await db.insert(expenses).values({
    id: expenseId,
    companyId: user.companyId,
    submittedById: user.id,
    departmentId: parsed.departmentId,
    amountPaise: parsed.amountPaise,
    category: parsed.category,
    vendor: parsed.vendor,
    gstin: parsed.gstin ?? null,
    gstAmountPaise: parsed.gstAmountPaise ?? null,
    invoiceDate: parsed.invoiceDate,
    description: parsed.description ?? null,
    receiptUrl: parsed.receiptUrl ?? null,
    status,
    currentApproverId,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  // Auto-approve: create reimbursement immediately
  if (status === 'approved') {
    await db.insert(reimbursements).values({
      id: createId(),
      expenseId,
      userId: user.id,
      amountPaise: parsed.amountPaise,
      status: 'queued',
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  // Notify approver
  if (currentApproverId) {
    await notify({
      userId: currentApproverId,
      type: 'expense_submitted',
      title: 'New expense needs approval',
      body: `${user.name} submitted ₹${(parsed.amountPaise / 100).toLocaleString('en-IN')} for ${parsed.vendor}`,
      link: `/approvals`,
    })
  }

  await logAudit({
    companyId: user.companyId,
    actorId: user.id,
    action: isDraft ? 'expense.draft' : 'expense.submit',
    entityType: 'expense',
    entityId: expenseId,
  })

  revalidatePath('/expenses')
  redirect('/expenses')
}

export async function deleteExpense(expenseId: string) {
  const user = await requireUser()

  const [expense] = await db
    .select()
    .from(expenses)
    .where(and(eq(expenses.id, expenseId), eq(expenses.submittedById, user.id)))
    .limit(1)

  if (!expense || expense.status !== 'draft') {
    throw new Error('Cannot delete this expense')
  }

  await db.delete(expenses).where(eq(expenses.id, expenseId))

  await logAudit({
    companyId: user.companyId,
    actorId: user.id,
    action: 'expense.delete',
    entityType: 'expense',
    entityId: expenseId,
  })

  revalidatePath('/expenses')
}
