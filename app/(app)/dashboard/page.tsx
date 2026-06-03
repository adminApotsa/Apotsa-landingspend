import { requireUser } from '@/lib/auth'
import Link from 'next/link'
import { db } from '@/lib/db'
import { expenses, users as usersTable, reimbursements } from '@/lib/db/schema'
import { eq, and, count, sum, desc } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'

export default async function DashboardPage() {
  const user = await requireUser()
  const isAdmin = user.role === 'admin' || user.role === 'finance_manager'
  const isManager = user.role === 'department_head'

  if (isAdmin) return <AdminDashboard user={user} />
  if (isManager) return <ManagerDashboard user={user} />
  return <EmployeeDashboard user={user} />
}

async function AdminDashboard({ user }: { user: { companyId: string; name: string } }) {
  let stats = { monthlySpend: 0, pendingApprovals: 0, activeEmployees: 0, reimbursementsQueued: 0 }
  let recentExpenses: Array<{ id: string; vendor: string; amountPaise: number; status: string }> = []

  try {
    const [monthlySpendResult] = await db
      .select({ total: sum(expenses.amountPaise) })
      .from(expenses)
      .where(eq(expenses.companyId, user.companyId))

    const [pendingResult] = await db
      .select({ cnt: count() })
      .from(expenses)
      .where(and(eq(expenses.companyId, user.companyId), eq(expenses.status, 'pending_l1')))

    const [employeeResult] = await db
      .select({ cnt: count() })
      .from(usersTable)
      .where(eq(usersTable.companyId, user.companyId))

    const [reimburseResult] = await db
      .select({ cnt: count() })
      .from(reimbursements)
      .innerJoin(expenses, eq(reimbursements.expenseId, expenses.id))
      .where(and(eq(expenses.companyId, user.companyId), eq(reimbursements.status, 'queued')))

    stats = {
      monthlySpend: Number(monthlySpendResult?.total ?? 0),
      pendingApprovals: Number(pendingResult?.cnt ?? 0),
      activeEmployees: Number(employeeResult?.cnt ?? 0),
      reimbursementsQueued: Number(reimburseResult?.cnt ?? 0),
    }

    recentExpenses = await db
      .select({ id: expenses.id, vendor: expenses.vendor, amountPaise: expenses.amountPaise, status: expenses.status })
      .from(expenses)
      .where(eq(expenses.companyId, user.companyId))
      .orderBy(desc(expenses.createdAt))
      .limit(5)
  } catch {
    // DB not connected yet — show empty state
  }

  const statCards = [
    { label: 'Monthly spend', value: formatINR(stats.monthlySpend), sub: 'This month' },
    { label: 'Pending approvals', value: String(stats.pendingApprovals), sub: 'Need review' },
    { label: 'Active employees', value: String(stats.activeEmployees), sub: 'In your team' },
    { label: 'Reimbursements queued', value: String(stats.reimbursementsQueued), sub: 'Awaiting payout' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Dashboard</h1>
          <p className="text-stone-500 mt-1 text-sm">Welcome back, {user.name.split(' ')[0]}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statCards.map(({ label, value, sub }) => (
          <div key={label} className="bg-white rounded-2xl border border-stone-200 p-6">
            <p className="text-sm text-stone-500">{label}</p>
            <p className="tabular-nums text-2xl font-semibold text-stone-900 mt-2">{value}</p>
            <p className="text-xs text-stone-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-stone-900">Recent expenses</h2>
            <Link href="/expenses" className="text-sm text-blue-600 hover:text-blue-700">View all</Link>
          </div>
          {recentExpenses.length === 0 ? (
            <EmptyState message="No expenses yet" cta="Submit first expense" href="/expenses/submit" />
          ) : (
            <ul className="space-y-3">
              {recentExpenses.map((exp) => (
                <li key={exp.id} className="flex items-center justify-between">
                  <span className="text-sm text-stone-700">{exp.vendor}</span>
                  <span className="tabular-nums text-sm font-medium text-stone-900">{formatINR(exp.amountPaise)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Quick actions</h2>
          <div className="space-y-2">
            <Link href="/approvals" className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-stone-100 transition-colors">
              <span className="text-sm font-medium text-stone-700">Review pending approvals</span>
              <span className="tabular-nums text-sm text-blue-600">{stats.pendingApprovals}</span>
            </Link>
            <Link href="/reimbursements" className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-stone-100 transition-colors">
              <span className="text-sm font-medium text-stone-700">Process reimbursements</span>
              <span className="tabular-nums text-sm text-blue-600">{stats.reimbursementsQueued} queued</span>
            </Link>
            <Link href="/gst" className="flex items-center justify-between p-3 rounded-xl bg-stone-50 hover:bg-stone-100 transition-colors">
              <span className="text-sm font-medium text-stone-700">GST reconciliation</span>
              <span className="text-xs text-stone-500">Upload GSTR-2B →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

async function ManagerDashboard({ user }: { user: { companyId: string; name: string; departmentId: string | null } }) {
  let pendingCount = 0

  try {
    if (user.departmentId) {
      const [result] = await db
        .select({ cnt: count() })
        .from(expenses)
        .where(and(eq(expenses.departmentId, user.departmentId), eq(expenses.status, 'pending_l1')))
      pendingCount = Number(result?.cnt ?? 0)
    }
  } catch {
    // DB not connected
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-8">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <p className="text-sm text-stone-500">Pending approvals</p>
          <p className="tabular-nums text-2xl font-semibold text-stone-900 mt-2">{pendingCount}</p>
          <Link href="/approvals" className="text-xs text-blue-600 mt-3 block">Review →</Link>
        </div>
      </div>
    </div>
  )
}

async function EmployeeDashboard({ user }: { user: { id: string; name: string } }) {
  let myStats = { total: 0, pending: 0, approved: 0 }
  let myExpenses: Array<{ id: string; vendor: string; amountPaise: number; status: string; createdAt: Date }> = []

  try {
    const [totResult] = await db.select({ cnt: count() }).from(expenses).where(eq(expenses.submittedById, user.id))
    const [pendResult] = await db.select({ cnt: count() }).from(expenses).where(and(eq(expenses.submittedById, user.id), eq(expenses.status, 'pending_l1')))
    const [appResult] = await db.select({ cnt: count() }).from(expenses).where(and(eq(expenses.submittedById, user.id), eq(expenses.status, 'approved')))
    myStats = {
      total: Number(totResult?.cnt ?? 0),
      pending: Number(pendResult?.cnt ?? 0),
      approved: Number(appResult?.cnt ?? 0),
    }
    myExpenses = await db
      .select({ id: expenses.id, vendor: expenses.vendor, amountPaise: expenses.amountPaise, status: expenses.status, createdAt: expenses.createdAt })
      .from(expenses)
      .where(eq(expenses.submittedById, user.id))
      .orderBy(desc(expenses.createdAt))
      .limit(5)
  } catch {
    // DB not connected
  }

  const statusLabel: Record<string, string> = {
    draft: 'Draft', pending_l1: 'Pending', pending_l2: 'In review',
    approved: 'Approved', rejected: 'Rejected', reimbursed: 'Paid',
  }
  const statusColor: Record<string, string> = {
    draft: 'text-stone-500', pending_l1: 'text-amber-600', pending_l2: 'text-blue-600',
    approved: 'text-green-600', rejected: 'text-red-600', reimbursed: 'text-green-700',
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">My expenses</h1>
        <Link href="/expenses/submit" className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors flex items-center">
          + Submit expense
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Total submitted', value: String(myStats.total) },
          { label: 'Pending approval', value: String(myStats.pending) },
          { label: 'Approved', value: String(myStats.approved) },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white rounded-2xl border border-stone-200 p-6">
            <p className="text-sm text-stone-500">{label}</p>
            <p className="tabular-nums text-2xl font-semibold text-stone-900 mt-2">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 bg-white rounded-2xl border border-stone-200">
        <div className="p-6 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900">Recent expenses</h2>
        </div>
        {myExpenses.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-stone-500 text-sm">No expenses yet</p>
            <Link href="/expenses/submit" className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700">
              Submit your first expense →
            </Link>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {myExpenses.map((exp) => (
              <li key={exp.id} className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="text-sm font-medium text-stone-900">{exp.vendor}</p>
                  <p className="text-xs text-stone-400 mt-0.5">{new Date(exp.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-sm font-medium text-stone-900">{formatINR(exp.amountPaise)}</p>
                  <p className={`text-xs mt-0.5 ${statusColor[exp.status] ?? 'text-stone-500'}`}>
                    {statusLabel[exp.status] ?? exp.status}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function EmptyState({ message, cta, href }: { message: string; cta: string; href: string }) {
  return (
    <div className="text-center py-8">
      <p className="text-stone-500 text-sm">{message}</p>
      <Link href={href} className="mt-3 inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-700">
        {cta} →
      </Link>
    </div>
  )
}
