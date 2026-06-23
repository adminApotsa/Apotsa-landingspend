'use server'

import { randomBytes } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { and, eq, inArray } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import {
  db, companies, users, subscriptions, auditLogs, platformDeletionLog,
  notifications, approvals, reimbursements, helpdeskComments, helpdeskTickets,
  employeeProfiles, attendanceRegularizations, attendance, locations, branches,
  designations, legalEntities, grades, businessUnits, shifts, leaveBalances,
  leaveRequests, leaveTypes, candidates, jobPostings, assetAssignments, assets,
  payslips, payrollRuns, performanceReviews, performanceReviewCycles,
  salaryStructures, documents, gstReconciliations, gstr2bUploads, expenses,
  invites, cardWaitlist, holidays, hrModuleConfig, policies, departments,
} from '@apotsa/db'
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

export const INDUSTRIES = [
  'technology', 'finance', 'manufacturing', 'retail', 'healthcare', 'education', 'other',
] as const
export const COUNTRIES = ['India', 'United States', 'United Kingdom', 'Singapore', 'UAE'] as const
export const TIMEZONES = [
  'Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Europe/London', 'America/New_York',
] as const
export const CURRENCIES = ['INR', 'USD', 'GBP', 'AED', 'SGD'] as const
const SLUG_RE = /^[a-z0-9-]+$/

function readPlanEmployeeLimit(formData: FormData): number | null {
  const tier = String(formData.get('planTier') ?? '50')
  if (tier === '50') return 50
  if (tier === '100') return 100
  const custom = String(formData.get('customEmployeeLimit') ?? '').trim()
  return custom ? Number.parseInt(custom, 10) : null
}

async function readCompanyExtras(formData: FormData): Promise<
  | { ok: true; values: {
      industry: string | null; companySize: number | null; country: string | null
      timezone: string | null; currency: string | null; slug: string | null
      status: string; planEmployeeLimit: number | null; mrr: number | null
      renewalDate: string | null
    } }
  | { ok: false; error: string }
> {
  const industry = String(formData.get('industry') ?? '').trim() || null
  if (industry && !(INDUSTRIES as readonly string[]).includes(industry)) {
    return { ok: false, error: 'Unrecognized industry.' }
  }
  const country = String(formData.get('country') ?? '').trim() || null
  if (country && !(COUNTRIES as readonly string[]).includes(country)) {
    return { ok: false, error: 'Unrecognized country.' }
  }
  const timezone = String(formData.get('timezone') ?? '').trim() || null
  if (timezone && !(TIMEZONES as readonly string[]).includes(timezone)) {
    return { ok: false, error: 'Unrecognized timezone.' }
  }
  const currency = String(formData.get('currency') ?? '').trim() || null
  if (currency && !(CURRENCIES as readonly string[]).includes(currency)) {
    return { ok: false, error: 'Unrecognized currency.' }
  }
  const slugRaw = String(formData.get('slug') ?? '').trim().toLowerCase()
  const slug = slugRaw || null
  if (slug && !SLUG_RE.test(slug)) {
    return { ok: false, error: 'Slug may only contain lowercase letters, numbers, and hyphens.' }
  }
  const status = String(formData.get('status') ?? 'active')
  if (status !== 'trial' && status !== 'active') {
    return { ok: false, error: 'Status must be trial or active.' }
  }
  const companySizeRaw = String(formData.get('companySize') ?? '').trim()
  const companySize = companySizeRaw ? Number.parseInt(companySizeRaw, 10) : null
  const mrrRaw = String(formData.get('mrr') ?? '').trim()
  const mrr = mrrRaw ? Number.parseInt(mrrRaw, 10) : null
  // companies.renewalDate is a Drizzle `date` column in (default) string mode,
  // so it must be persisted as a YYYY-MM-DD string, not a Date instance.
  const renewalDateRaw = String(formData.get('renewalDate') ?? '').trim()
  const renewalDate = renewalDateRaw || null
  const planEmployeeLimit = readPlanEmployeeLimit(formData)

  return {
    ok: true,
    values: { industry, companySize, country, timezone, currency, slug, status, planEmployeeLimit, mrr, renewalDate },
  }
}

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
    const extras = await readCompanyExtras(formData)
    if (!extras.ok) return extras

    const companyId = createId()
    await db.insert(companies).values({
      id: companyId,
      name: companyName,
      gstin,
      pan,
      ...extras.values,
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
    const extras = await readCompanyExtras(formData)
    if (!extras.ok) return extras

    await db
      .update(companies)
      .set({ name: companyName, gstin, pan, ...extras.values, updatedAt: new Date() })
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

export async function permanentlyDeleteCompany(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const staff = await requirePlatformStaff()

  const companyId = String(formData.get('companyId') ?? '')
  const confirmName = String(formData.get('confirmName') ?? '').trim()
  if (!companyId) return { ok: false, error: 'Missing company.' }

  const companyRows = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1)
  const company = companyRows[0]
  if (!company) return { ok: false, error: 'Company not found.' }
  if (confirmName !== company.name) {
    return { ok: false, error: 'Typed name does not match the company name exactly.' }
  }

  try {
    const supabaseUserIds = await db.transaction(async (tx) => {
      const userRows = await tx
        .select({ id: users.id, supabaseUserId: users.supabaseUserId })
        .from(users)
        .where(eq(users.companyId, companyId))
      const userIds = userRows.map((u) => u.id)

      const expenseRows = await tx.select({ id: expenses.id }).from(expenses).where(eq(expenses.companyId, companyId))
      const expenseIds = expenseRows.map((e) => e.id)

      const ticketRows = await tx
        .select({ id: helpdeskTickets.id })
        .from(helpdeskTickets)
        .where(eq(helpdeskTickets.companyId, companyId))
      const ticketIds = ticketRows.map((t) => t.id)

      // 1. Tables with no direct company_id column — scoped via their parent's ids.
      if (userIds.length) {
        await tx.delete(notifications).where(inArray(notifications.userId, userIds))
      }
      if (expenseIds.length) {
        await tx.delete(approvals).where(inArray(approvals.expenseId, expenseIds))
        await tx.delete(reimbursements).where(inArray(reimbursements.expenseId, expenseIds))
      }
      if (ticketIds.length) {
        await tx.delete(helpdeskComments).where(inArray(helpdeskComments.ticketId, ticketIds))
      }

      // 2. Every remaining company-scoped table, children before the tables
      //    they reference, so no FK constraint is ever violated.
      await tx.delete(employeeProfiles).where(eq(employeeProfiles.companyId, companyId))
      await tx.delete(attendanceRegularizations).where(eq(attendanceRegularizations.companyId, companyId))
      await tx.delete(attendance).where(eq(attendance.companyId, companyId))
      await tx.delete(locations).where(eq(locations.companyId, companyId))
      await tx.delete(branches).where(eq(branches.companyId, companyId))
      await tx.delete(designations).where(eq(designations.companyId, companyId))
      await tx.delete(legalEntities).where(eq(legalEntities.companyId, companyId))
      await tx.delete(grades).where(eq(grades.companyId, companyId))
      await tx.delete(businessUnits).where(eq(businessUnits.companyId, companyId))
      await tx.delete(shifts).where(eq(shifts.companyId, companyId))
      await tx.delete(leaveBalances).where(eq(leaveBalances.companyId, companyId))
      await tx.delete(leaveRequests).where(eq(leaveRequests.companyId, companyId))
      await tx.delete(leaveTypes).where(eq(leaveTypes.companyId, companyId))
      await tx.delete(helpdeskTickets).where(eq(helpdeskTickets.companyId, companyId))
      await tx.delete(candidates).where(eq(candidates.companyId, companyId))
      await tx.delete(jobPostings).where(eq(jobPostings.companyId, companyId))
      await tx.delete(assetAssignments).where(eq(assetAssignments.companyId, companyId))
      await tx.delete(assets).where(eq(assets.companyId, companyId))
      await tx.delete(payslips).where(eq(payslips.companyId, companyId))
      await tx.delete(payrollRuns).where(eq(payrollRuns.companyId, companyId))
      await tx.delete(performanceReviews).where(eq(performanceReviews.companyId, companyId))
      await tx.delete(performanceReviewCycles).where(eq(performanceReviewCycles.companyId, companyId))
      await tx.delete(salaryStructures).where(eq(salaryStructures.companyId, companyId))
      await tx.delete(documents).where(eq(documents.companyId, companyId))
      await tx.delete(gstReconciliations).where(eq(gstReconciliations.companyId, companyId))
      await tx.delete(gstr2bUploads).where(eq(gstr2bUploads.companyId, companyId))
      await tx.delete(expenses).where(eq(expenses.companyId, companyId))
      await tx.delete(invites).where(eq(invites.companyId, companyId))
      await tx.delete(cardWaitlist).where(eq(cardWaitlist.companyId, companyId))
      await tx.delete(holidays).where(eq(holidays.companyId, companyId))
      await tx.delete(auditLogs).where(eq(auditLogs.companyId, companyId))
      await tx.delete(subscriptions).where(eq(subscriptions.companyId, companyId))
      await tx.delete(hrModuleConfig).where(eq(hrModuleConfig.companyId, companyId))
      await tx.delete(policies).where(eq(policies.companyId, companyId))
      await tx.delete(departments).where(eq(departments.companyId, companyId))

      // 3. Users, then the company row itself.
      await tx.delete(users).where(eq(users.companyId, companyId))
      await tx.delete(companies).where(eq(companies.id, companyId))

      return userRows.map((u) => u.supabaseUserId)
    })

    // Supabase Auth accounts live outside Postgres — clean them up after the
    // DB transaction commits. A failure here is logged, not thrown: it leaves
    // an orphaned auth user with no DB row, which getAuthUser() already
    // treats as "not provisioned" (harmless, just not fully cleaned up).
    const admin = createAdminClient()
    for (const supabaseUserId of supabaseUserIds) {
      const { error } = await admin.auth.admin.deleteUser(supabaseUserId)
      if (error) console.error('[admin] failed to delete Supabase auth user', supabaseUserId, error)
    }

    await db.insert(platformDeletionLog).values({
      id: createId(),
      companyId,
      companyName: company.name,
      staffEmail: staff.email ?? 'unknown',
      rowCounts: { deletedUsers: supabaseUserIds.length },
      createdAt: new Date(),
    })
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Failed to delete company.' }
  }

  // redirect() works by throwing internally — it must run outside the
  // try/catch above, or its control-flow exception gets swallowed and
  // reported back as a generic error. Server-driven navigation here (rather
  // than a client useEffect + router.push after reading { ok: true }) avoids
  // a race against Next's automatic post-action refresh of the current
  // route, which would otherwise re-render this now-deleted company's page
  // and hit notFound() before the client redirect could take effect.
  revalidatePath('/admin')
  redirect('/admin')
}
