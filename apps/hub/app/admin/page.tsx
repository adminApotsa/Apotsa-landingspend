import Link from 'next/link'
import { and, desc, eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies, users, subscriptions } from '@apotsa/db'
import { SignOutButton } from '../launcher/SignOutButton'

export const dynamic = 'force-dynamic'

export default async function AdminPage() {
  const staff = await requirePlatformStaff()

  const allCompanies = await db.select().from(companies).orderBy(desc(companies.createdAt))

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
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-base font-semibold tracking-tight text-stone-900">
            APOTSA <span className="text-stone-400">· Admin</span>
          </span>
          <div className="flex items-center gap-4">
            <Link href="/admin/audit" className="text-sm text-stone-500 hover:text-stone-700">
              Audit log
            </Link>
            <span className="text-sm text-stone-500">{staff.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-stone-900">Customers</h1>
            <p className="text-stone-600 mt-1 text-sm">{rows.length} provisioned</p>
          </div>
          <Link
            href="/admin/customers/new"
            className="h-10 px-4 inline-flex items-center rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            New customer
          </Link>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
            No customers yet. Provision your first one.
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-left text-stone-500">
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-5 py-3 font-medium">Admin</th>
                  <th className="px-5 py-3 font-medium">Products</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ company, admin, products }) => (
                  <tr key={company.id} className="border-b border-stone-100 last:border-0">
                    <td className="px-5 py-3 font-medium text-stone-900">{company.name}</td>
                    <td className="px-5 py-3 text-stone-600">{admin?.email ?? '—'}</td>
                    <td className="px-5 py-3 text-stone-600">
                      {products.length ? products.join(', ') : '—'}
                    </td>
                    <td className="px-5 py-3">
                      {company.deactivatedAt ? (
                        <span className="text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-full px-2.5 py-1">
                          Deactivated
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-full px-2.5 py-1">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/customers/${company.id}`}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
