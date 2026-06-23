import { eq, gte } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies, subscriptions } from '@apotsa/db'

export const dynamic = 'force-dynamic'

export default async function AnalyticsPage() {
  await requirePlatformStaff()

  const allCompanies = await db
    .select({ id: companies.id, name: companies.name, createdAt: companies.createdAt, companySize: companies.companySize, planEmployeeLimit: companies.planEmployeeLimit })
    .from(companies)

  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
  const recentSignups = await db
    .select({ createdAt: companies.createdAt })
    .from(companies)
    .where(gte(companies.createdAt, sixMonthsAgo))
  const byMonth = new Map<string, number>()
  for (const c of recentSignups) {
    const key = c.createdAt.toLocaleDateString('en-IN', { year: 'numeric', month: 'short' })
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1)
  }

  const activeSubs = await db
    .select({ productSlug: subscriptions.productSlug })
    .from(subscriptions)
    .where(eq(subscriptions.status, 'active'))
  const byProduct = new Map<string, number>()
  for (const s of activeSubs) {
    byProduct.set(s.productSlug, (byProduct.get(s.productSlug) ?? 0) + 1)
  }

  const usage = allCompanies
    .filter((c) => c.companySize && c.planEmployeeLimit)
    .map((c) => ({ ...c, pct: Math.round((c.companySize! / c.planEmployeeLimit!) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 10)

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Usage Analytics</h1>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-stone-500">
        Signups, last 6 months
      </h2>
      <div className="mt-3 flex gap-3 flex-wrap">
        {Array.from(byMonth.entries()).map(([month, count]) => (
          <div key={month} className="rounded-2xl border border-stone-200 bg-white p-4 min-w-[100px]">
            <div className="text-xl font-semibold text-stone-900">{count}</div>
            <div className="text-xs text-stone-500">{month}</div>
          </div>
        ))}
        {byMonth.size === 0 && <p className="text-sm text-stone-500">No signups in this window.</p>}
      </div>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-stone-500">
        Active product adoption
      </h2>
      <div className="mt-3 flex gap-3 flex-wrap">
        {Array.from(byProduct.entries()).map(([slug, count]) => (
          <div key={slug} className="rounded-2xl border border-stone-200 bg-white p-4 min-w-[100px]">
            <div className="text-xl font-semibold text-stone-900">{count}</div>
            <div className="text-xs text-stone-500">{slug}</div>
          </div>
        ))}
        {byProduct.size === 0 && <p className="text-sm text-stone-500">No active subscriptions.</p>}
      </div>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-stone-500">
        Highest plan utilization
      </h2>
      {usage.length === 0 ? (
        <p className="mt-3 text-sm text-stone-500">
          No clients have both a company size and a plan limit set yet.
        </p>
      ) : (
        <div className="mt-3 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-stone-500">
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Size / Limit</th>
                <th className="px-5 py-3 font-medium">Utilization</th>
              </tr>
            </thead>
            <tbody>
              {usage.map((c) => (
                <tr key={c.id} className="border-b border-stone-100 last:border-0">
                  <td className="px-5 py-3 font-medium text-stone-900">{c.name}</td>
                  <td className="px-5 py-3 text-stone-600">{c.companySize} / {c.planEmployeeLimit}</td>
                  <td className="px-5 py-3 text-stone-600">{c.pct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
