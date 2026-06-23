import { asc, eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, products, platformSettings } from '@apotsa/db'
import { NewCustomerForm } from './NewCustomerForm'

export const dynamic = 'force-dynamic'

export default async function NewCustomerPage() {
  await requirePlatformStaff()
  const catalog = await db.select().from(products).orderBy(asc(products.sortOrder))
  const settingsRows = await db.select().from(platformSettings).where(eq(platformSettings.id, 'default')).limit(1)
  const defaults = settingsRows[0] ?? { defaultCountry: 'India', defaultTimezone: 'Asia/Kolkata', defaultCurrency: 'INR' }

  return (
    <NewCustomerForm
      products={catalog.map((p) => ({ slug: p.slug, name: p.name, status: p.status }))}
      defaultCountry={defaults.defaultCountry}
      defaultTimezone={defaults.defaultTimezone}
      defaultCurrency={defaults.defaultCurrency}
    />
  )
}
