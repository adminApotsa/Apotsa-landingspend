import { redirect } from 'next/navigation'
import { requireUser, isPlatformStaffEmail } from '@apotsa/auth'
import { createClient } from '@apotsa/auth/server'
import { db, products, subscriptions } from '@apotsa/db'
import { and, asc, eq } from 'drizzle-orm'
import { SignOutButton } from './SignOutButton'

// Spend product origin — used as the fallback deep link when a product row has
// no explicit deep_link_base (only Spend is live today).
const spendUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3001'

export default async function LauncherPage() {
  // Platform staff have no users row — route them to the admin console rather than
  // through requireUser (which would otherwise bounce them back to sign-in).
  const supabase = await createClient()
  const {
    data: { user: sbUser },
  } = await supabase.auth.getUser()
  if (isPlatformStaffEmail(sbUser?.email)) {
    redirect('/admin')
  }

  const user = await requireUser()

  // Every product in the catalogue, left-joined to THIS company's subscription
  // (if any), ordered for display.
  const rows = await db
    .select({
      slug: products.slug,
      name: products.name,
      description: products.description,
      status: products.status,
      deepLinkBase: products.deepLinkBase,
      subStatus: subscriptions.status,
      subExpiresAt: subscriptions.expiresAt,
    })
    .from(products)
    .leftJoin(
      subscriptions,
      and(
        eq(subscriptions.productSlug, products.slug),
        eq(subscriptions.companyId, user.companyId),
      ),
    )
    .orderBy(asc(products.sortOrder))

  const now = new Date()
  const tiles = rows.map((p) => {
    const entitled =
      p.subStatus === 'active' && (!p.subExpiresAt || p.subExpiresAt > now)
    const launchable = p.status === 'available' && entitled
    return {
      slug: p.slug,
      name: p.name,
      description: p.description,
      comingSoon: p.status === 'coming_soon',
      launchable,
      href: launchable ? p.deepLinkBase ?? `${spendUrl}/dashboard` : null,
    }
  })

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
          {tiles.map((product) =>
            product.launchable && product.href ? (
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
                    {product.comingSoon ? 'Coming soon' : 'Contact sales'}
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
