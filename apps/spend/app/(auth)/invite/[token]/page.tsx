import { db } from '@/lib/db'
import { invites, companies } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { InviteAcceptForm } from './InviteAcceptForm'

export default async function InviteAcceptPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params

  let invite = null
  let companyName = ''

  try {
    const [inv] = await db
      .select()
      .from(invites)
      .where(eq(invites.token, token))
      .limit(1)

    if (!inv || inv.acceptedAt || inv.expiresAt < new Date()) {
      notFound()
    }

    invite = inv

    const [co] = await db
      .select({ name: companies.name })
      .from(companies)
      .where(eq(companies.id, inv.companyId))
      .limit(1)

    companyName = co?.name ?? 'your company'
  } catch {
    notFound()
  }

  const roleLabel: Record<string, string> = {
    admin: 'Admin', finance_manager: 'Finance Manager',
    department_head: 'Department Manager', employee: 'Employee',
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-8">
        <div className="mb-6">
          <div className="h-12 w-12 rounded-xl bg-stone-900 text-white flex items-center justify-center text-sm font-bold mb-4">
            A
          </div>
          <h1 className="text-2xl font-semibold text-stone-900">Join {companyName}</h1>
          <p className="text-stone-500 mt-2 text-sm">
            You&apos;ve been invited to join as <strong>{roleLabel[invite!.role] ?? invite!.role}</strong>.
          </p>
        </div>

        <InviteAcceptForm
          token={token}
          email={invite!.email}
          companyName={companyName}
          companyId={invite!.companyId}
          role={invite!.role}
          departmentId={invite!.departmentId}
        />
      </div>
    </div>
  )
}
