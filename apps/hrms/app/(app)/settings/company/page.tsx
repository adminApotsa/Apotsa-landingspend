import { requireRole } from '@apotsa/auth'
import { db, companies } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { CompanyForm } from './CompanyForm'

export default async function CompanySettingsPage() {
  const user = await requireRole(['admin'])

  let name = ''
  try {
    const [co] = await db.select({ name: companies.name }).from(companies).where(eq(companies.id, user.companyId)).limit(1)
    if (co) name = co.name
  } catch {
    // DB not ready
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Company</h2>
      <p className="text-stone-500 text-sm mb-6">Update your company name (shared across every Apotsa product)</p>
      <CompanyForm name={name} />
    </div>
  )
}
