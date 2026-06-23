import Link from 'next/link'
import { isNull, sql } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies } from '@apotsa/db'

export const dynamic = 'force-dynamic'

export default async function BillingPage() {
  await requirePlatformStaff()

  const billed = await db
    .select({
      id: companies.id, name: companies.name, mrr: companies.mrr,
      currency: companies.currency, planEmployeeLimit: companies.planEmployeeLimit,
      renewalDate: companies.renewalDate,
    })
    .from(companies)
    .where(isNull(companies.deactivatedAt))

  const totalMrr = billed.reduce((sum, c) => sum + (c.mrr ?? 0), 0)
  const byTier = new Map<string, number>()
  for (const c of billed) {
    const key = c.planEmployeeLimit ? `${c.planEmployeeLimit} employees` : 'Custom'
    byTier.set(key, (byTier.get(key) ?? 0) + 1)
  }
  const thirtyDaysOut = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  const upcomingRenewals = billed
    .filter((c) => c.renewalDate && new Date(c.renewalDate) <= thirtyDaysOut)
    .sort((a, b) => new Date(a.renewalDate!).getTime() - new Date(b.renewalDate!).getTime())

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Plans & Billing</h1>
      <p className="text-stone-600 mt-1 text-sm">
        Display-only — figures are staff-entered on each client&apos;s Edit page, not computed from
        a payment processor.
      </p>

      <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="text-2xl font-semibold text-stone-900">
            ₹{totalMrr.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-stone-500 mt-1">Total MRR (active clients)</div>
        </div>
        {Array.from(byTier.entries()).map(([tier, count]) => (
          <div key={tier} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="text-2xl font-semibold text-stone-900">{count}</div>
            <div className="text-xs text-stone-500 mt-1">{tier}</div>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-stone-500">
        Renewals in the next 30 days
      </h2>
      {upcomingRenewals.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
          None.
        </div>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-stone-500">
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Renewal date</th>
                <th className="px-5 py-3 font-medium">MRR</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {upcomingRenewals.map((c) => (
                <tr key={c.id} className="border-b border-stone-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-stone-900">{c.name}</td>
                  <td className="px-5 py-3 text-stone-600">
                    {new Date(c.renewalDate!).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {c.mrr ? `${c.currency ?? 'INR'} ${c.mrr.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/customers/${c.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
                      Manage →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
