import { requireUser } from '@apotsa/auth'
import { db, subscriptions } from '@apotsa/db'
import { and, eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'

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
