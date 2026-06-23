import { asc } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, products } from '@apotsa/db'
import { ProductToggle } from './ProductToggle'

export const dynamic = 'force-dynamic'

export default async function ProductsPage() {
  await requirePlatformStaff()
  const catalog = await db.select().from(products).orderBy(asc(products.sortOrder))

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Products</h1>
      <p className="text-stone-600 mt-1 text-sm">The product catalog offered to new clients.</p>

      <div className="mt-8 divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white">
        {catalog.map((p) => (
          <div key={p.slug} className="flex items-center justify-between px-5 py-4">
            <div>
              <div className="text-sm font-medium text-stone-900">{p.name}</div>
              <div className="text-xs text-stone-500">{p.description || p.slug}</div>
            </div>
            <ProductToggle slug={p.slug} status={p.status} />
          </div>
        ))}
      </div>
    </div>
  )
}
