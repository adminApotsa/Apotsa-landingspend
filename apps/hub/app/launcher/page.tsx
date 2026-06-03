import { requireUser } from '@apotsa/auth'
import { SignOutButton } from './SignOutButton'

// Spend product origin. Phase 2 replaces this hand-rolled grid with a launcher
// driven by the company's `subscriptions` rows + per-product deep links.
const spendUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'

interface Product {
  slug: string
  name: string
  description: string
  href: string | null
  status: 'available' | 'coming-soon'
  when?: string
}

const products: Product[] = [
  {
    slug: 'spend',
    name: 'Spend',
    description: 'Expenses, approvals, GST reconciliation, and instant UPI reimbursements.',
    href: `${spendUrl}/dashboard`,
    status: 'available',
  },
  {
    slug: 'cards',
    name: 'Corporate Cards',
    description: 'Issue, freeze, and reconcile cards from the same policy engine.',
    href: null,
    status: 'coming-soon',
    when: 'Q2 2026',
  },
  {
    slug: 'crm',
    name: 'Employee CRM',
    description: 'One employee record across every finance workflow.',
    href: null,
    status: 'coming-soon',
    when: 'Q3 2026',
  },
  {
    slug: 'travel',
    name: 'Travel',
    description: 'Bookings, per-diem, and reimbursements stitched into one trip.',
    href: null,
    status: 'coming-soon',
    when: 'Q4 2026',
  },
]

export default async function LauncherPage() {
  const user = await requireUser()

  return (
    <div className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <span className="text-base font-semibold tracking-tight text-stone-900">APOTSA</span>
          <div className="flex items-center gap-4">
            <span className="text-sm text-stone-500">{user.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="text-3xl font-semibold text-stone-900">
            Welcome back{user.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-stone-600 mt-2">
            {user.company?.name ? `${user.company.name} · ` : ''}Choose a product to get started.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {products.map((product) =>
            product.status === 'available' && product.href ? (
              <a
                key={product.slug}
                href={product.href}
                className="group rounded-2xl border border-stone-200 bg-white p-6 transition-all hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-stone-900">{product.name}</h2>
                  <span className="text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-full px-2.5 py-1">
                    Open
                  </span>
                </div>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">{product.description}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 group-hover:gap-2.5 transition-all">
                  Launch {product.name} →
                </span>
              </a>
            ) : (
              <div
                key={product.slug}
                className="rounded-2xl border border-stone-200 bg-white/60 p-6 opacity-70"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-stone-500">{product.name}</h2>
                  <span className="text-xs font-medium text-stone-500 bg-stone-100 rounded-full px-2.5 py-1">
                    {product.when ?? 'Coming soon'}
                  </span>
                </div>
                <p className="text-sm text-stone-500 mt-2 leading-relaxed">{product.description}</p>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  )
}
