import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { departments, users as usersTable, expenses } from '@/lib/db/schema'
import { eq, and, count, sum, isNull } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'
import { DepartmentsClient } from './DepartmentsClient'

export default async function DepartmentsPage() {
  const user = await requireRole(['admin'])

  let rows: Array<{
    id: string; name: string; monthlyBudgetPaise: number;
    memberCount: number; monthlySpendPaise: number;
  }> = []

  try {
    const deptList = await db
      .select()
      .from(departments)
      .where(eq(departments.companyId, user.companyId))
      .orderBy(departments.name)

    for (const dept of deptList) {
      const [memberResult] = await db
        .select({ cnt: count() })
        .from(usersTable)
        .where(and(eq(usersTable.departmentId, dept.id), isNull(usersTable.deletedAt)))

      const [spendResult] = await db
        .select({ total: sum(expenses.amountPaise) })
        .from(expenses)
        .where(and(eq(expenses.departmentId, dept.id)))

      rows.push({
        id: dept.id,
        name: dept.name,
        monthlyBudgetPaise: dept.monthlyBudgetPaise,
        memberCount: Number(memberResult?.cnt ?? 0),
        monthlySpendPaise: Number(spendResult?.total ?? 0),
      })
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Departments</h1>
          <p className="text-stone-500 mt-1 text-sm">{rows.length} departments</p>
        </div>
      </div>
      <DepartmentsClient rows={rows} />
    </div>
  )
}
