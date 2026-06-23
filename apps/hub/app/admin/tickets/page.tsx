import { desc, eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, helpdeskTickets, companies, users } from '@apotsa/db'

export const dynamic = 'force-dynamic'

export default async function TicketsPage() {
  await requirePlatformStaff()

  const rows = await db
    .select({
      id: helpdeskTickets.id,
      subject: helpdeskTickets.subject,
      category: helpdeskTickets.category,
      status: helpdeskTickets.status,
      createdAt: helpdeskTickets.createdAt,
      companyId: helpdeskTickets.companyId,
      companyName: companies.name,
      raisedByName: users.name,
    })
    .from(helpdeskTickets)
    .leftJoin(companies, eq(helpdeskTickets.companyId, companies.id))
    .leftJoin(users, eq(helpdeskTickets.userId, users.id))
    .orderBy(desc(helpdeskTickets.createdAt))
    .limit(200)

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Support / Tickets</h1>
      <p className="text-stone-600 mt-1 text-sm">
        Read-only view across every company&apos;s internal HR helpdesk. Latest {rows.length}.
      </p>

      {rows.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
          No tickets raised yet.
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-left text-stone-500">
                <th className="px-5 py-3 font-medium">When</th>
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Raised by</th>
                <th className="px-5 py-3 font-medium">Subject</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-stone-100 last:border-0">
                  <td className="px-5 py-3 text-stone-500 whitespace-nowrap">
                    {r.createdAt.toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-5 py-3 text-stone-900">{r.companyName ?? '—'}</td>
                  <td className="px-5 py-3 text-stone-600">{r.raisedByName ?? '—'}</td>
                  <td className="px-5 py-3 font-medium text-stone-900">{r.subject}</td>
                  <td className="px-5 py-3 text-stone-600">{r.category}</td>
                  <td className="px-5 py-3 text-stone-600">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
