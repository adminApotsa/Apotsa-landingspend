import Link from 'next/link'
import { notFound } from 'next/navigation'
import { asc, eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies, users, subscriptions, products } from '@apotsa/db'
import { toggleProduct } from '../../actions'
import { EditCompanyForm } from './EditCompanyForm'
import { AddUserForm } from './AddUserForm'
import { ResetPasswordButton } from './ResetPasswordButton'
import { UserStatusButton } from './UserStatusButton'
import { DangerZone } from './DangerZone'

export const dynamic = 'force-dynamic'

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requirePlatformStaff()
  const { id } = await params

  const companyRows = await db.select().from(companies).where(eq(companies.id, id)).limit(1)
  const company = companyRows[0]
  if (!company) notFound()

  const team = await db.select().from(users).where(eq(users.companyId, id))
  const catalog = await db.select().from(products).orderBy(asc(products.sortOrder))
  const subs = await db.select().from(subscriptions).where(eq(subscriptions.companyId, id))
  const subBySlug = new Map(subs.map((s) => [s.productSlug, s]))

  return (
    <div className="min-h-screen bg-stone-50">
      <main className="max-w-3xl mx-auto px-6 py-12">
        <Link href="/admin" className="text-sm text-stone-500 hover:text-stone-700">
          ← Customers
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-stone-900">{company.name}</h1>
        <p className="text-stone-500 mt-1 text-sm">
          {[company.gstin && `GSTIN ${company.gstin}`, company.pan && `PAN ${company.pan}`]
            .filter(Boolean)
            .join(' · ') || 'No GSTIN/PAN on file'}
        </p>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Company details</h2>
          <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-5">
            <EditCompanyForm company={company} />
          </div>
        </section>

        {/* Products */}
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Products</h2>
          <div className="mt-3 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
            {catalog.map((p) => {
              const sub = subBySlug.get(p.slug)
              const active = sub?.status === 'active'
              return (
                <div key={p.slug} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <div className="text-sm font-medium text-stone-900">{p.name}</div>
                    <div className="text-xs text-stone-500">
                      {active ? 'Active' : sub ? 'Suspended' : 'Not enabled'}
                      {p.status === 'coming_soon' && ' · product coming soon'}
                    </div>
                  </div>
                  <form action={toggleProduct}>
                    <input type="hidden" name="companyId" value={company.id} />
                    <input type="hidden" name="productSlug" value={p.slug} />
                    <input type="hidden" name="next" value={active ? 'suspended' : 'active'} />
                    <button
                      type="submit"
                      className={`h-8 px-3 rounded-lg text-xs font-medium ${
                        active
                          ? 'border border-stone-200 text-stone-700 hover:bg-stone-100'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      {active ? 'Suspend' : 'Enable'}
                    </button>
                  </form>
                </div>
              )
            })}
          </div>
        </section>

        {/* Team */}
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Team</h2>
          <div className="mt-3 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
            {team.map((u) => (
              <div key={u.id} className="flex items-center justify-between px-5 py-3">
                <div>
                  <div className="text-sm font-medium text-stone-900">
                    {u.name}{' '}
                    <span className="text-stone-400 font-normal">· {u.role}</span>
                    {u.deletedAt && (
                      <span className="ml-2 text-xs font-medium text-red-600 bg-red-50 border border-red-100 rounded-full px-2 py-0.5">
                        Deactivated
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-500">
                    {u.email}
                    {u.mustChangePassword && ' · must change password'}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <UserStatusButton user={u} />
                  <ResetPasswordButton userId={u.id} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Add user */}
        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Add a user</h2>
          <div className="mt-3 rounded-2xl border border-stone-200 bg-white p-5">
            <AddUserForm companyId={company.id} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">Danger zone</h2>
          <div className="mt-3">
            <DangerZone company={company} />
          </div>
        </section>
      </main>
    </div>
  )
}
