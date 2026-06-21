import { requireUser } from '@apotsa/auth'
import { db, products, subscriptions } from '@apotsa/db'
import { and, asc, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

// Per-product origins, used as the fallback deep link when a product row has
// no explicit deep_link_base set in the DB. Every app (hub/spend/hrms) must
// set all of these in its own env so any app can link to any other.
const PRODUCT_ORIGINS: Record<string, string | undefined> = {
  spend: process.env.NEXT_PUBLIC_SPEND_URL,
  hrms: process.env.NEXT_PUBLIC_HRMS_URL,
}

/**
 * Gate a product app behind an active subscription.
 *
 * Calls requireUser() first (which redirects unauthenticated users to the hub
 * sign-in), then checks the user's company has an active, non-expired
 * subscription to `slug`. If not, the user is sent back to the hub launcher.
 * Returns the authenticated user on success.
 *
 * Use this in a product app's top-level (app) layout so every page is gated at
 * one boundary.
 */
export async function requireProduct(slug: string) {
  const user = await requireUser()

  const rows = await db
    .select({ status: subscriptions.status, expiresAt: subscriptions.expiresAt })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.companyId, user.companyId),
        eq(subscriptions.productSlug, slug),
      ),
    )
    .limit(1)

  const sub = rows[0]
  const active =
    sub?.status === 'active' && (!sub.expiresAt || sub.expiresAt > new Date())

  if (!active) {
    redirect(`${process.env.NEXT_PUBLIC_HUB_URL ?? ''}/launcher`)
  }

  return user
}

/** A product's deep link: the DB override if set, else its well-known origin + `/dashboard`. */
export function resolveProductHref(slug: string, deepLinkBase: string | null): string | null {
  if (deepLinkBase) return deepLinkBase
  const origin = PRODUCT_ORIGINS[slug]
  return origin ? `${origin}/dashboard` : null
}

export interface EntitledProduct {
  slug: string
  name: string
  href: string
}

/**
 * Every product this company has an active, non-expired subscription to,
 * with a resolved deep link. Used by the hub launcher and by each product
 * app's own app-switcher, so a user can jump between apps without going
 * back through the hub launcher every time.
 */
export async function listEntitledProducts(companyId: string): Promise<EntitledProduct[]> {
  const rows = await db
    .select({
      slug: products.slug,
      name: products.name,
      status: products.status,
      deepLinkBase: products.deepLinkBase,
      subStatus: subscriptions.status,
      subExpiresAt: subscriptions.expiresAt,
    })
    .from(products)
    .leftJoin(subscriptions, and(eq(subscriptions.productSlug, products.slug), eq(subscriptions.companyId, companyId)))
    .orderBy(asc(products.sortOrder))

  const now = new Date()
  const result: EntitledProduct[] = []
  for (const p of rows) {
    const entitled = p.subStatus === 'active' && (!p.subExpiresAt || p.subExpiresAt > now)
    if (p.status !== 'available' || !entitled) continue
    const href = resolveProductHref(p.slug, p.deepLinkBase)
    if (href) result.push({ slug: p.slug, name: p.name, href })
  }
  return result
}
