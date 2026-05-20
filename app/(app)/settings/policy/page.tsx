import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { policies } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { PolicyForm } from './PolicyForm'

export default async function PolicySettingsPage() {
  const user = await requireRole(['admin'])

  let policy = { autoApproveLimitPaise: 500000, l1ThresholdPaise: 1000000 }
  try {
    const [p] = await db
      .select({ autoApproveLimitPaise: policies.autoApproveLimitPaise, l1ThresholdPaise: policies.l1ThresholdPaise })
      .from(policies)
      .where(eq(policies.companyId, user.companyId))
      .limit(1)
    if (p) policy = { autoApproveLimitPaise: p.autoApproveLimitPaise, l1ThresholdPaise: p.l1ThresholdPaise }
  } catch {}

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Approval policy</h2>
      <p className="text-stone-500 text-sm mb-6">Set spending thresholds that determine how expenses are routed</p>
      <PolicyForm
        autoApproveRupees={policy.autoApproveLimitPaise / 100}
        l1ThresholdRupees={policy.l1ThresholdPaise / 100}
      />

      <div className="mt-8 p-4 bg-stone-50 rounded-xl border border-stone-200">
        <h3 className="text-sm font-semibold text-stone-900 mb-3">How it works</h3>
        <div className="space-y-2 text-sm text-stone-600">
          <p>• Below auto-approve limit → expense is approved automatically</p>
          <p>• Between auto-approve and L1 threshold → goes to department manager</p>
          <p>• Above L1 threshold → goes to manager, then finance for final approval</p>
        </div>
      </div>
    </div>
  )
}
