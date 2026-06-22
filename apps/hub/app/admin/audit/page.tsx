import Link from 'next/link'
import { desc, eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, auditLogs, companies } from '@apotsa/db'

export const dynamic = 'force-dynamic'

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<{ companyId?: string }>
}) {
  const staff = await requirePlatformStaff()
  const { companyId } = await searchParams

  const baseQuery = db
    .select({
      id: auditLogs.id,
      action: auditLogs.action,
      entityType: auditLogs.entityType,
      entityId: auditLogs.entityId,
      metadata: auditLogs.metadata,
      createdAt: auditLogs.createdAt,
      companyId: auditLogs.companyId,
      companyName: companies.name,
    })
    .from(auditLogs)
    .leftJoin(companies, eq(auditLogs.companyId, companies.id))
    .orderBy(desc(auditLogs.createdAt))
    .limit(200)

  const rows = companyId ? await baseQuery.where(eq(auditLogs.companyId, companyId)) : await baseQuery

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-base font-semibold tracking-tight text-stone-900">
            APOTSA <span className="text-stone-400">· Audit log</span>
          </span>
          <span className="text-sm text-stone-500">{staff.email}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <Link href="/admin" className="text-sm text-stone-500 hover:text-stone-700">
          ← Customers
        </Link>
        <h1 className="mt-4 text-2xl font-semibold text-stone-900">Audit log</h1>
        <p className="text-stone-600 mt-1 text-sm">
          Latest {rows.length} action{rows.length === 1 ? '' : 's'}
          {companyId ? ' for this company' : ' across all companies'}.
        </p>

        {rows.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
            No actions logged yet.
          </div>
        ) : (
          <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200 text-left text-stone-500">
                  <th className="px-5 py-3 font-medium">When</th>
                  <th className="px-5 py-3 font-medium">Company</th>
                  <th className="px-5 py-3 font-medium">By</th>
                  <th className="px-5 py-3 font-medium">Action</th>
                  <th className="px-5 py-3 font-medium">Entity</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-stone-100 last:border-0">
                    <td className="px-5 py-3 text-stone-500 whitespace-nowrap">
                      {r.createdAt.toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-3 text-stone-900">
                      {r.companyId ? (
                        <Link href={`/admin/customers/${r.companyId}`} className="text-blue-600 hover:text-blue-700">
                          {r.companyName ?? r.companyId}
                        </Link>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-5 py-3 text-stone-600">
                      {(r.metadata as { staffEmail?: string } | null)?.staffEmail ?? '—'}
                    </td>
                    <td className="px-5 py-3 font-medium text-stone-900">{r.action}</td>
                    <td className="px-5 py-3 text-stone-600">
                      {r.entityType} · {r.entityId}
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
