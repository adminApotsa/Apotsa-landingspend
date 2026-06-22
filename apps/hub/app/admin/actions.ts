'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { and, eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { db, companies, users, subscriptions, auditLogs } from '@apotsa/db'
import { createAdminClient } from '@apotsa/auth/admin'
import { requirePlatformStaff } from '@apotsa/auth'

export type AdminActionState = {
  ok: boolean
  error?: string
  tempPassword?: string
  email?: string
  companyId?: string
}

const ROLES = ['admin', 'finance_manager', 'department_head', 'hr_admin', 'employee'] as const
type Role = (typeof ROLES)[number]

// A staff-set temp password. The user is forced to rotate it on first login
// (users.must_change_password), so this only needs to be unguessable, not memorable.
function genPassword(): string {
  return randomBytes(12).toString('base64url')
}

async function audit(input: {
  companyId: string
  staffEmail: string
  action: string
  entityType: string
  entityId: string
  metadata?: Record<string, unknown>
}): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      id: createId(),
      companyId: input.companyId,
      actorId: null, // staff have no users row
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: { ...(input.metadata ?? {}), staffEmail: input.staffEmail },
      createdAt: new Date(),
    })
  } catch (err) {
    console.error('[admin audit] failed to write log', err)
  }
}

// Create a Supabase auth user (no email confirmation) + a users row flagged for a
// forced password change. Returns the temp password to show the staffer once.
async function provisionUser(opts: {
  email: string
  name: string
  companyId: string
  role: Role
  password?: string
}): Promise<string> {
  const password = opts.password?.trim() || genPassword()
  const admin = createAdminClient()
  const { data, error } = await admin.auth.admin.createUser({
    email: opts.email,
    password,
    email_confirm: true, // staff-provisioned — no confirmation email needed
    user_metadata: { name: opts.name },
  })
  if (error || !data.user) {
    throw new Error(error?.message || 'Failed to create the auth user')
  }
  await db.insert(users).values({
    id: createId(),
    supabaseUserId: data.user.id,
    email: opts.email,
    name: opts.name,
    companyId: opts.companyId,
    role: opts.role,
    onboardingCompleted: 'false',
    mustChangePassword: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })
  return password
}

export async function createCustomer(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()

  const companyName = String(formData.get('companyName') ?? '').trim()
  const gstin = String(formData.get('gstin') ?? '').trim() || null
  const pan = String(formData.get('pan') ?? '').trim() || null
  const adminName = String(formData.get('adminName') ?? '').trim()
  const adminEmail = String(formData.get('adminEmail') ?? '').trim().toLowerCase()
  const typedPassword = String(formData.get('password') ?? '')
  const selectedProducts = formData.getAll('products').map(String)

  if (!companyName || !adminName || !adminEmail) {
    return { ok: false, error: 'Company name, admin name, and admin email are required.' }
  }
  if (typedPassword && typedPassword.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' }
  }

  try {
    const companyId = createId()
    await db.insert(companies).values({
      id: companyId,
      name: companyName,
      gstin,
      pan,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const tempPassword = await provisionUser({
      email: adminEmail,
      name: adminName,
      companyId,
      role: 'admin',
      password: typedPassword || undefined,
    })

    // Always entitle Spend; add any extra selected products.
    const slugs = Array.from(new Set(['spend', ...selectedProducts]))
    for (const slug of slugs) {
      await db.insert(subscriptions).values({
        id: createId(),
        companyId,
        productSlug: slug,
        status: 'active',
        startedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }

    await audit({
      companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'customer.create',
      entityType: 'company',
      entityId: companyId,
      metadata: { adminEmail, products: slugs },
    })

    revalidatePath('/admin')
    return { ok: true, tempPassword, email: adminEmail, companyId }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to create customer.' }
  }
}

export async function addUser(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()

  const companyId = String(formData.get('companyId') ?? '')
  const name = String(formData.get('name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim().toLowerCase()
  const roleRaw = String(formData.get('role') ?? 'employee')
  const role: Role = (ROLES as readonly string[]).includes(roleRaw) ? (roleRaw as Role) : 'employee'
  const typedPassword = String(formData.get('password') ?? '')

  if (!companyId || !name || !email) {
    return { ok: false, error: 'Name and email are required.' }
  }
  if (typedPassword && typedPassword.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' }
  }

  try {
    const tempPassword = await provisionUser({
      email,
      name,
      companyId,
      role,
      password: typedPassword || undefined,
    })
    await audit({
      companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'user.create',
      entityType: 'user',
      entityId: email,
      metadata: { role },
    })
    revalidatePath(`/admin/customers/${companyId}`)
    return { ok: true, tempPassword, email }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to add user.' }
  }
}

export async function resetPassword(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()

  const userId = String(formData.get('userId') ?? '')
  const typedPassword = String(formData.get('password') ?? '')
  if (typedPassword && typedPassword.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.' }
  }

  try {
    const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
    const u = rows[0]
    if (!u) return { ok: false, error: 'User not found.' }

    const password = typedPassword || genPassword()
    const admin = createAdminClient()
    const { error } = await admin.auth.admin.updateUserById(u.supabaseUserId, { password })
    if (error) return { ok: false, error: error.message }

    await db
      .update(users)
      .set({ mustChangePassword: true, updatedAt: new Date() })
      .where(eq(users.id, userId))

    await audit({
      companyId: u.companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'user.reset_password',
      entityType: 'user',
      entityId: userId,
    })
    revalidatePath(`/admin/customers/${u.companyId}`)
    return { ok: true, tempPassword: password, email: u.email }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to reset password.' }
  }
}

// Plain form action (no UI return) — enable or suspend a product for a company.
export async function toggleProduct(formData: FormData): Promise<void> {
  const staff = await requirePlatformStaff()

  const companyId = String(formData.get('companyId') ?? '')
  const productSlug = String(formData.get('productSlug') ?? '')
  const next = String(formData.get('next') ?? 'active') === 'suspended' ? 'suspended' : 'active'
  if (!companyId || !productSlug) return

  const existing = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.companyId, companyId), eq(subscriptions.productSlug, productSlug)))
    .limit(1)

  if (existing[0]) {
    await db
      .update(subscriptions)
      .set({ status: next, updatedAt: new Date() })
      .where(eq(subscriptions.id, existing[0].id))
  } else {
    await db.insert(subscriptions).values({
      id: createId(),
      companyId,
      productSlug,
      status: next,
      startedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  await audit({
    companyId,
    staffEmail: staff.email ?? 'unknown',
    action: `subscription.${next}`,
    entityType: 'subscription',
    entityId: `${companyId}:${productSlug}`,
  })
  revalidatePath(`/admin/customers/${companyId}`)
}

export async function updateCompany(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()

  const companyId = String(formData.get('companyId') ?? '')
  const companyName = String(formData.get('companyName') ?? '').trim()
  const gstin = String(formData.get('gstin') ?? '').trim() || null
  const pan = String(formData.get('pan') ?? '').trim() || null

  if (!companyId || !companyName) {
    return { ok: false, error: 'Company name is required.' }
  }

  try {
    await db
      .update(companies)
      .set({ name: companyName, gstin, pan, updatedAt: new Date() })
      .where(eq(companies.id, companyId))

    await audit({
      companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'company.update',
      entityType: 'company',
      entityId: companyId,
      metadata: { companyName, gstin, pan },
    })

    revalidatePath(`/admin/customers/${companyId}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to update company.' }
  }
}

export async function deactivateCompany(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const companyId = String(formData.get('companyId') ?? '')
  if (!companyId) return { ok: false, error: 'Missing company.' }

  try {
    await db
      .update(companies)
      .set({ deactivatedAt: new Date(), updatedAt: new Date() })
      .where(eq(companies.id, companyId))

    await audit({
      companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'company.deactivate',
      entityType: 'company',
      entityId: companyId,
    })

    revalidatePath(`/admin/customers/${companyId}`)
    revalidatePath('/admin')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to deactivate company.' }
  }
}

export async function reactivateCompany(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const companyId = String(formData.get('companyId') ?? '')
  if (!companyId) return { ok: false, error: 'Missing company.' }

  try {
    await db
      .update(companies)
      .set({ deactivatedAt: null, updatedAt: new Date() })
      .where(eq(companies.id, companyId))

    await audit({
      companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'company.reactivate',
      entityType: 'company',
      entityId: companyId,
    })

    revalidatePath(`/admin/customers/${companyId}`)
    revalidatePath('/admin')
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to reactivate company.' }
  }
}

export async function deactivateUser(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const userId = String(formData.get('userId') ?? '')
  if (!userId) return { ok: false, error: 'Missing user.' }

  try {
    const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
    const u = rows[0]
    if (!u) return { ok: false, error: 'User not found.' }

    await db
      .update(users)
      .set({ deletedAt: new Date(), updatedAt: new Date() })
      .where(eq(users.id, userId))

    await audit({
      companyId: u.companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'user.deactivate',
      entityType: 'user',
      entityId: userId,
    })

    revalidatePath(`/admin/customers/${u.companyId}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to deactivate user.' }
  }
}

export async function reactivateUser(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()
  const userId = String(formData.get('userId') ?? '')
  if (!userId) return { ok: false, error: 'Missing user.' }

  try {
    const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1)
    const u = rows[0]
    if (!u) return { ok: false, error: 'User not found.' }

    await db
      .update(users)
      .set({ deletedAt: null, updatedAt: new Date() })
      .where(eq(users.id, userId))

    await audit({
      companyId: u.companyId,
      staffEmail: staff.email ?? 'unknown',
      action: 'user.reactivate',
      entityType: 'user',
      entityId: userId,
    })

    revalidatePath(`/admin/customers/${u.companyId}`)
    return { ok: true }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to reactivate user.' }
  }
}
