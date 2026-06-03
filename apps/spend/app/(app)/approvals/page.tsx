import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { expenses, users as usersTable, departments, approvals } from '@/lib/db/schema'
import { eq, and, desc, or } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'
import { getSignedReceiptUrls } from '@/lib/supabase/storage'
import { ApprovalsClient } from './ApprovalsClient'

export default async function ApprovalsPage() {
  const user = await requireRole(['admin', 'finance_manager', 'department_head'])

  let pendingRows: Array<{
    id: string; vendor: string; amountPaise: number; category: string;
    status: string; submitterName: string; submitterEmail: string;
    departmentName: string; createdAt: Date; description: string | null;
    receiptUrl: string | null;
  }> = []

  let allRows: typeof pendingRows = []

  try {
    const isAdmin = user.role === 'admin' || user.role === 'finance_manager'

    const baseFilter = isAdmin
      ? and(
          eq(expenses.companyId, user.companyId),
          or(eq(expenses.status, 'pending_l1'), eq(expenses.status, 'pending_l2'))
        )
      : and(
          eq(expenses.companyId, user.companyId),
          eq(expenses.currentApproverId, user.id),
          or(eq(expenses.status, 'pending_l1'), eq(expenses.status, 'pending_l2'))
        )

    const fetchPending = await db
      .select({
        id: expenses.id,
        vendor: expenses.vendor,
        amountPaise: expenses.amountPaise,
        category: expenses.category,
        status: expenses.status,
        submitterName: usersTable.name,
        submitterEmail: usersTable.email,
        departmentName: departments.name,
        createdAt: expenses.createdAt,
        description: expenses.description,
        receiptUrl: expenses.receiptUrl,
      })
      .from(expenses)
      .leftJoin(usersTable, eq(expenses.submittedById, usersTable.id))
      .leftJoin(departments, eq(expenses.departmentId, departments.id))
      .where(baseFilter)
      .orderBy(desc(expenses.createdAt))
      .limit(100)

    pendingRows = fetchPending.map(r => ({
      id: r.id,
      vendor: r.vendor,
      amountPaise: r.amountPaise,
      category: r.category,
      status: r.status,
      submitterName: r.submitterName ?? 'Unknown',
      submitterEmail: r.submitterEmail ?? '',
      departmentName: r.departmentName ?? '—',
      createdAt: r.createdAt,
      description: r.description,
      receiptUrl: r.receiptUrl,
    }))

    // All team requests (for admins)
    if (isAdmin) {
      const fetchAll = await db
        .select({
          id: expenses.id,
          vendor: expenses.vendor,
          amountPaise: expenses.amountPaise,
          category: expenses.category,
          status: expenses.status,
          submitterName: usersTable.name,
          submitterEmail: usersTable.email,
          departmentName: departments.name,
          createdAt: expenses.createdAt,
          description: expenses.description,
          receiptUrl: expenses.receiptUrl,
        })
        .from(expenses)
        .leftJoin(usersTable, eq(expenses.submittedById, usersTable.id))
        .leftJoin(departments, eq(expenses.departmentId, departments.id))
        .where(eq(expenses.companyId, user.companyId))
        .orderBy(desc(expenses.createdAt))
        .limit(200)

      allRows = fetchAll.map(r => ({
        id: r.id,
        vendor: r.vendor,
        amountPaise: r.amountPaise,
        category: r.category,
        status: r.status,
        submitterName: r.submitterName ?? 'Unknown',
        submitterEmail: r.submitterEmail ?? '',
        departmentName: r.departmentName ?? '—',
        createdAt: r.createdAt,
        description: r.description,
        receiptUrl: r.receiptUrl,
      }))
    }
  } catch {
    // DB not ready
  }

  // Receipts live in a private bucket — convert stored paths to short-lived signed URLs.
  try {
    const signed = await getSignedReceiptUrls([...pendingRows, ...allRows].map(r => r.receiptUrl))
    pendingRows = pendingRows.map(r => ({ ...r, receiptUrl: r.receiptUrl ? signed.get(r.receiptUrl) ?? null : null }))
    allRows = allRows.map(r => ({ ...r, receiptUrl: r.receiptUrl ? signed.get(r.receiptUrl) ?? null : null }))
  } catch {
    // Signing unavailable — leave values as-is.
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Approvals</h1>
        <p className="text-stone-500 mt-1 text-sm">{pendingRows.length} awaiting your review</p>
      </div>
      <ApprovalsClient pendingRows={pendingRows} allRows={allRows} isAdmin={user.role === 'admin' || user.role === 'finance_manager'} />
    </div>
  )
}
