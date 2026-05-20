import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { departments, policies } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { SubmitExpenseForm } from './SubmitExpenseForm'

export default async function SubmitExpensePage() {
  const user = await requireUser()

  let deptList: Array<{ id: string; name: string }> = []
  let policyData = { autoApproveLimitPaise: 500000, l1ThresholdPaise: 1000000 }
  let categories = ['Travel', 'Food', 'Office', 'Software', 'Other']

  try {
    deptList = await db
      .select({ id: departments.id, name: departments.name })
      .from(departments)
      .where(eq(departments.companyId, user.companyId))

    const [policy] = await db
      .select()
      .from(policies)
      .where(eq(policies.companyId, user.companyId))
      .limit(1)

    if (policy) {
      policyData = {
        autoApproveLimitPaise: policy.autoApproveLimitPaise,
        l1ThresholdPaise: policy.l1ThresholdPaise,
      }
      if (Array.isArray(policy.expenseCategories)) {
        categories = policy.expenseCategories
      }
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-8">Submit expense</h1>
      <SubmitExpenseForm
        departments={deptList}
        defaultDepartmentId={user.departmentId ?? ''}
        categories={categories}
        policy={policyData}
      />
    </div>
  )
}
