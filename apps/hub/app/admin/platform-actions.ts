'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { db, platformStaff, platformSettings, platformAuditLog, products } from '@apotsa/db'
import { requirePlatformStaff } from '@apotsa/auth'
import { COUNTRIES, TIMEZONES, CURRENCIES } from './constants'
import type { AdminActionState } from './actions'

// Separate from actions.ts's audit() helper: auditLogs.companyId is NOT NULL,
// but these actions (staff management, product catalog, platform defaults)
// have no associated company. platformAuditLog has no such constraint.
async function platformAudit(input: {
  staffEmail: string
  action: string
  entityType: string
  entityId: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  try {
    await db.insert(platformAuditLog).values({
      id: createId(),
      staffEmail: input.staffEmail,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata ?? null,
      createdAt: new Date(),
    })
  } catch (err) {
    console.error('[platform audit] failed to write log', err)
  }
}

export async function addPlatformStaff(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const name = String(formData.get('name') ?? '').trim() || null
  if (!email) return { ok: false, error: 'Email is required.' }

  try {
    const id = createId()
    await db.insert(platformStaff).values({ id, email, name, createdAt: new Date() })
    await platformAudit({
      staffEmail: staff.email ?? 'unknown',
      action: 'platform_staff.add',
      entityType: 'platform_staff',
      entityId: id,
      metadata: { email },
    })
    revalidatePath('/admin/staff')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to add staff member.' }
  }
}

export async function removePlatformStaff(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const staffId = String(formData.get('staffId') ?? '')
  if (!staffId) return { ok: false, error: 'Missing staff id.' }

  try {
    await db.delete(platformStaff).where(eq(platformStaff.id, staffId))
    await platformAudit({
      staffEmail: staff.email ?? 'unknown',
      action: 'platform_staff.remove',
      entityType: 'platform_staff',
      entityId: staffId,
    })
    revalidatePath('/admin/staff')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to remove staff member.' }
  }
}

export async function toggleProductStatus(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const slug = String(formData.get('slug') ?? '')
  const next = String(formData.get('next') ?? '') === 'available' ? 'available' : 'coming_soon'
  if (!slug) return { ok: false, error: 'Missing product.' }

  try {
    await db.update(products).set({ status: next }).where(eq(products.slug, slug))
    await platformAudit({
      staffEmail: staff.email ?? 'unknown',
      action: 'product.toggle',
      entityType: 'product',
      entityId: slug,
      metadata: { next },
    })
    revalidatePath('/admin/products')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update product.' }
  }
}

export async function savePlatformSettings(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const defaultCountry = String(formData.get('defaultCountry') ?? '')
  const defaultTimezone = String(formData.get('defaultTimezone') ?? '')
  const defaultCurrency = String(formData.get('defaultCurrency') ?? '')

  if (!(COUNTRIES as readonly string[]).includes(defaultCountry)) {
    return { ok: false, error: 'Unrecognized country.' }
  }
  if (!(TIMEZONES as readonly string[]).includes(defaultTimezone)) {
    return { ok: false, error: 'Unrecognized timezone.' }
  }
  if (!(CURRENCIES as readonly string[]).includes(defaultCurrency)) {
    return { ok: false, error: 'Unrecognized currency.' }
  }

  try {
    await db
      .update(platformSettings)
      .set({ defaultCountry, defaultTimezone, defaultCurrency, updatedAt: new Date() })
      .where(eq(platformSettings.id, 'default'))
    await platformAudit({
      staffEmail: staff.email ?? 'unknown',
      action: 'platform_settings.update',
      entityType: 'platform_settings',
      entityId: 'default',
      metadata: { defaultCountry, defaultTimezone, defaultCurrency },
    })
    revalidatePath('/admin/settings')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to save settings.' }
  }
}
