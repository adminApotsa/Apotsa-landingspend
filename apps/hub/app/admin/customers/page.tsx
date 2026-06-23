import Link from 'next/link'
import { and, desc, eq, ilike, isNotNull, isNull, type SQL } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies, users, subscriptions } from '@apotsa/db'
import { INDUSTRIES } from '../constants'

export const dynamic = 'force-dynamic'

type SearchParams = { q?: string; status?: string; industry?: string }

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requirePlatformStaff()
  const { q, status, industry } = await searchParams

  const conditions: SQL[] = []
  if (q) conditions.push(ilike(companies.name, `%${q}%`))
  if (industry) conditions.push(eq(companies.industry, industry))
  if (status === 'trial') conditions.push(and(eq(companies.status, 'trial'), isNull(companies.deactivatedAt))!)
  if (status === 'active') conditions.push(and(eq(companies.status, 'active'), isNull(companies.deactivatedAt))!)
  if (status === 'suspended') conditions.push(isNotNull(companies.deactivatedAt))

  const allCompanies = await db
    .select()
    .from(companies)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(companies.createdAt))

  const rows = await Promise.all(
    allCompanies.map(async (c) => {
      const admins = await db
        .select()
        .from(users)
        .where(and(eq(users.companyId, c.id), eq(users.role, 'admin')))
        .limit(1)
      const activeSubs = await db
        .select({ slug: subscriptions.productSlug })
        .from(subscriptions)
        .where(and(eq(subscriptions.companyId, c.id), eq(subscriptions.status, 'active')))
      return { company: c, admin: admins[0], products: activeSubs.map((s) => s.slug) }
    }),
  )

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Clients</h1>
          <p className="text-stone-600 mt-1 text-sm">{rows.length} matching</p>
        </div>
        <Link
          href="/admin/customers/new"
          className="h-10 px-4 inline-flex items-center rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          New client
        </Link>
      </div>

      <form className="flex flex-wrap gap-3 mb-6" method="get">
        <input
          name="q"
          defaultValue={q ?? ''}
          placeholder="Search by company name…"
          className="h-10 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[200px]"
        />
        <select name="status" defaultValue={status ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm">
          <option value="">All statuses</option>
          <option value="trial">Trial</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
        </select>
        <select name="industry" defaultValue={industry ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm">
          <option value="">All industries</option>
          {INDUSTRIES.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
        <button type="submit" className="h-10 px-4 rounded-lg border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-100">
          Apply
        </button>
        <Link href="/admin/customers" className="h-10 px-4 inline-flex items-center text-sm text-stone-500 hover:text-stone-700">
          Clear
        </Link>
      </form>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
          No clients match these filters.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-stone-500">
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Plan</th>
                <th className="px-5 py-3 font-medium">MRR</th>
                <th className="px-5 py-3 font-medium">Renewal</th>
                <th className="px-5 py-3 font-medium">Products</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ company, admin, products }) => (
                <tr key={company.id} className="border-b border-stone-100 last:border-0">
                  <td className="px-5 py-3">
                    <div className="font-medium text-stone-900">{company.name}</div>
                    <div className="text-xs text-stone-500">{admin?.email ?? '—'}</div>
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {company.planEmployeeLimit ? `${company.planEmployeeLimit} employees` : 'Custom'}
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {company.mrr ? `${company.currency ?? 'INR'} ${company.mrr.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="px-5 py-3 text-stone-600">
                    {company.renewalDate ? new Date(company.renewalDate).toLocaleDateString('en-IN') : '—'}
                  </td>
                  <td className="px-5 py-3 text-stone-600">{products.length ? products.join(', ') : '—'}</td>
                  <td className="px-5 py-3">
                    {company.deactivatedAt ? (
                      <span className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-full px-2.5 py-1">Suspended</span>
                    ) : company.status === 'trial' ? (
                      <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-100 rounded-full px-2.5 py-1">Trial</span>
                    ) : (
                      <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-full px-2.5 py-1">Active</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <Link href={`/admin/customers/${company.id}`} className="text-blue-600 hover:text-blue-700 font-medium">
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
