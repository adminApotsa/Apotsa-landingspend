import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { companies } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { CompanyForm } from './CompanyForm'

export default async function CompanySettingsPage() {
  const user = await requireRole(['admin'])

  let company = { name: '', gstin: '', pan: '' }
  try {
    const [co] = await db
      .select({ name: companies.name, gstin: companies.gstin, pan: companies.pan })
      .from(companies)
      .where(eq(companies.id, user.companyId))
      .limit(1)
    if (co) company = { name: co.name, gstin: co.gstin ?? '', pan: co.pan ?? '' }
  } catch {}

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Company</h2>
      <p className="text-stone-500 text-sm mb-6">Update your company details for GST compliance</p>
      <CompanyForm company={company} />
    </div>
  )
}
