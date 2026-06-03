import { asc } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, products } from '@apotsa/db'
import { NewCustomerForm } from './NewCustomerForm'

export const dynamic = 'force-dynamic'

export default async function NewCustomerPage() {
  await requirePlatformStaff()
  const catalog = await db.select().from(products).orderBy(asc(products.sortOrder))

  return (
    <NewCustomerForm
      products={catalog.map((p) => ({ slug: p.slug, name: p.name, status: p.status }))}
    />
  )
}
