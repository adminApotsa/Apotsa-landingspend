import { requireUser } from '@/lib/auth'
import Link from 'next/link'
import { db } from '@/lib/db'
import { expenses, users as usersTable, departments } from '@/lib/db/schema'
import { eq, and, desc, or, isNull } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'
import { ExpensesClient } from './ExpensesClient'

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft', pending_l1: 'Pending', pending_l2: 'In review',
  approved: 'Approved', rejected: 'Rejected', reimbursed: 'Paid',
}

const STATUS_COLOR: Record<string, string> = {
  draft: 'bg-stone-100 text-stone-600',
  pending_l1: 'bg-amber-100 text-amber-700',
  pending_l2: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  reimbursed: 'bg-emerald-100 text-emerald-700',
}

export default async function ExpensesPage() {
  const user = await requireUser()
  const isAdmin = user.role === 'admin' || user.role === 'finance_manager'
  const isManager = user.role === 'department_head'

  let rows: Array<{
    id: string; vendor: string; amountPaise: number; status: string;
    category: string; createdAt: Date; submitterName: string; departmentName: string;
  }> = []

  try {
    let baseQuery
    if (isAdmin) {
      baseQuery = await db
        .select({
          id: expenses.id,
          vendor: expenses.vendor,
          amountPaise: expenses.amountPaise,
          status: expenses.status,
          category: expenses.category,
          createdAt: expenses.createdAt,
          submitterName: usersTable.name,
          departmentName: departments.name,
        })
        .from(expenses)
        .leftJoin(usersTable, eq(expenses.submittedById, usersTable.id))
        .leftJoin(departments, eq(expenses.departmentId, departments.id))
        .where(eq(expenses.companyId, user.companyId))
        .orderBy(desc(expenses.createdAt))
        .limit(100)
    } else if (isManager && user.departmentId) {
      baseQuery = await db
        .select({
          id: expenses.id,
          vendor: expenses.vendor,
          amountPaise: expenses.amountPaise,
          status: expenses.status,
          category: expenses.category,
          createdAt: expenses.createdAt,
          submitterName: usersTable.name,
          departmentName: departments.name,
        })
        .from(expenses)
        .leftJoin(usersTable, eq(expenses.submittedById, usersTable.id))
        .leftJoin(departments, eq(expenses.departmentId, departments.id))
        .where(eq(expenses.departmentId, user.departmentId))
        .orderBy(desc(expenses.createdAt))
        .limit(100)
    } else {
      baseQuery = await db
        .select({
          id: expenses.id,
          vendor: expenses.vendor,
          amountPaise: expenses.amountPaise,
          status: expenses.status,
          category: expenses.category,
          createdAt: expenses.createdAt,
          submitterName: usersTable.name,
          departmentName: departments.name,
        })
        .from(expenses)
        .leftJoin(usersTable, eq(expenses.submittedById, usersTable.id))
        .leftJoin(departments, eq(expenses.departmentId, departments.id))
        .where(eq(expenses.submittedById, user.id))
        .orderBy(desc(expenses.createdAt))
        .limit(100)
    }

    rows = (baseQuery ?? []).map(r => ({
      id: r.id,
      vendor: r.vendor,
      amountPaise: r.amountPaise,
      status: r.status,
      category: r.category,
      createdAt: r.createdAt,
      submitterName: r.submitterName ?? 'Unknown',
      departmentName: r.departmentName ?? '—',
    }))
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Expenses</h1>
          <p className="text-stone-500 mt-1 text-sm">{rows.length} total</p>
        </div>
        <Link
          href="/expenses/submit"
          className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          + Submit expense
        </Link>
      </div>

      <ExpensesClient
        rows={rows}
        isAdmin={isAdmin || isManager}
        statusLabel={STATUS_LABEL}
        statusColor={STATUS_COLOR}
      />
    </div>
  )
}
