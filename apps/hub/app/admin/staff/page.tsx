import { desc } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, platformStaff } from '@apotsa/db'
import { StaffForm } from './StaffForm'

export const dynamic = 'force-dynamic'

export default async function StaffPage() {
  await requirePlatformStaff()
  const staffList = await db.select().from(platformStaff).orderBy(desc(platformStaff.createdAt))
  const envEmails = (process.env.PLATFORM_STAFF_EMAILS ?? '')
    .split(',').map((s) => s.trim()).filter(Boolean)

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Super Admins</h1>
      <p className="text-stone-600 mt-1 text-sm">
        Staff with access to this console. Env-configured staff (below) always have access and
        can&apos;t be removed here.
      </p>

      {envEmails.length > 0 && (
        <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Env-configured (PLATFORM_STAFF_EMAILS)
          </h2>
          <ul className="mt-2 space-y-1 text-sm text-stone-700">
            {envEmails.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Added via this page
        </h2>
        {staffList.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No staff added here yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-stone-100">
            {staffList.map((s) => (
              <li key={s.id} className="py-2 flex items-center justify-between">
                <div>
                  <div className="text-sm font-medium text-stone-900">{s.name ?? s.email}</div>
                  <div className="text-xs text-stone-500">{s.email}</div>
                </div>
                <StaffForm.RemoveButton staffId={s.id} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-stone-500 mb-3">
          Add a staff member
        </h2>
        <StaffForm.AddForm />
      </div>
    </div>
  )
}
