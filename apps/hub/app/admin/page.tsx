import Link from 'next/link'
import { isNull, isNotNull, and, eq, ne, sql } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, companies, users } from '@apotsa/db'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  await requirePlatformStaff()

  const [total] = await db.select({ count: sql<number>`count(*)` }).from(companies)
  const [trial] = await db
    .select({ count: sql<number>`count(*)` })
    .from(companies)
    .where(and(eq(companies.status, 'trial'), isNull(companies.deactivatedAt)))
  const [active] = await db
    .select({ count: sql<number>`count(*)` })
    .from(companies)
    .where(and(ne(companies.status, 'trial'), isNull(companies.deactivatedAt)))
  const [suspended] = await db
    .select({ count: sql<number>`count(*)` })
    .from(companies)
    .where(isNotNull(companies.deactivatedAt))
  const [totalUsers] = await db
    .select({ count: sql<number>`count(*)` })
    .from(users)
    .where(isNull(users.deletedAt))

  const cards = [
    { label: 'Total clients', value: Number(total.count) },
    { label: 'Trial clients', value: Number(trial.count) },
    { label: 'Active clients', value: Number(active.count) },
    { label: 'Suspended clients', value: Number(suspended.count) },
    { label: 'Total users', value: Number(totalUsers.count) },
  ]

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-stone-900">Dashboard</h1>
        <Link
          href="/admin/customers/new"
          className="h-10 px-4 inline-flex items-center rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
        >
          New client
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="text-2xl font-semibold text-stone-900">{c.value}</div>
            <div className="text-xs text-stone-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-stone-500">
        <Link href="/admin/customers" className="text-blue-600 hover:text-blue-700">
          View all clients →
        </Link>
      </p>
    </div>
  )
}
