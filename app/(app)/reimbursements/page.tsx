import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { reimbursements, expenses, users as usersTable } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'
import { ReimbursementsClient } from './ReimbursementsClient'

export default async function ReimbursementsPage() {
  const user = await requireUser()
  const isAdmin = user.role === 'admin' || user.role === 'finance_manager'

  let rows: Array<{
    id: string; amountPaise: number; status: string; createdAt: Date;
    updatedAt: Date; vendor: string; employeeName: string; employeeEmail: string;
    cashfreeTransferId: string | null; failureReason: string | null;
  }> = []

  try {
    if (isAdmin) {
      const data = await db
        .select({
          id: reimbursements.id,
          amountPaise: reimbursements.amountPaise,
          status: reimbursements.status,
          createdAt: reimbursements.createdAt,
          updatedAt: reimbursements.updatedAt,
          vendor: expenses.vendor,
          employeeName: usersTable.name,
          employeeEmail: usersTable.email,
          cashfreeTransferId: reimbursements.cashfreeTransferId,
          failureReason: reimbursements.failureReason,
        })
        .from(reimbursements)
        .leftJoin(expenses, eq(reimbursements.expenseId, expenses.id))
        .leftJoin(usersTable, eq(reimbursements.userId, usersTable.id))
        .where(eq(expenses.companyId, user.companyId))
        .orderBy(desc(reimbursements.createdAt))
        .limit(200)

      rows = data.map(r => ({
        id: r.id,
        amountPaise: r.amountPaise,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        vendor: r.vendor ?? '—',
        employeeName: r.employeeName ?? 'Unknown',
        employeeEmail: r.employeeEmail ?? '',
        cashfreeTransferId: r.cashfreeTransferId,
        failureReason: r.failureReason,
      }))
    } else {
      const data = await db
        .select({
          id: reimbursements.id,
          amountPaise: reimbursements.amountPaise,
          status: reimbursements.status,
          createdAt: reimbursements.createdAt,
          updatedAt: reimbursements.updatedAt,
          vendor: expenses.vendor,
          employeeName: usersTable.name,
          employeeEmail: usersTable.email,
          cashfreeTransferId: reimbursements.cashfreeTransferId,
          failureReason: reimbursements.failureReason,
        })
        .from(reimbursements)
        .leftJoin(expenses, eq(reimbursements.expenseId, expenses.id))
        .leftJoin(usersTable, eq(reimbursements.userId, usersTable.id))
        .where(eq(reimbursements.userId, user.id))
        .orderBy(desc(reimbursements.createdAt))
        .limit(100)

      rows = data.map(r => ({
        id: r.id,
        amountPaise: r.amountPaise,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
        vendor: r.vendor ?? '—',
        employeeName: r.employeeName ?? 'Unknown',
        employeeEmail: r.employeeEmail ?? '',
        cashfreeTransferId: r.cashfreeTransferId,
        failureReason: r.failureReason,
      }))
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Reimbursements</h1>
        <p className="text-stone-500 mt-1 text-sm">
          {isAdmin ? `${rows.filter(r => r.status === 'queued').length} queued for processing` : `${rows.length} total`}
        </p>
      </div>
      <ReimbursementsClient rows={rows} isAdmin={isAdmin} />
    </div>
  )
}
