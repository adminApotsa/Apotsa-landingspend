import { requireUser } from '@apotsa/auth'
import { db, documents } from '@apotsa/db'
import { eq, and, isNull, desc } from 'drizzle-orm'
import { PoliciesClient } from './PoliciesClient'

export default async function PoliciesPage() {
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'

  let policies: Array<{ id: string; name: string; createdAt: Date }> = []
  try {
    policies = await db
      .select({ id: documents.id, name: documents.name, createdAt: documents.createdAt })
      .from(documents)
      .where(and(eq(documents.companyId, user.companyId), isNull(documents.userId), eq(documents.category, 'policy')))
      .orderBy(desc(documents.createdAt))
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Policies</h1>
        <p className="text-stone-500 mt-1 text-sm">Company-wide policy documents.</p>
      </div>
      <PoliciesClient policies={policies} canManage={canManage} />
    </div>
  )
}
