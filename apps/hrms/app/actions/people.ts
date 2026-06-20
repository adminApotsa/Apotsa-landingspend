'use server'

import { revalidatePath } from 'next/cache'
import { randomBytes } from 'node:crypto'
import { createId } from '@paralleldrive/cuid2'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'
import { db, users, employeeProfiles, departments } from '@apotsa/db'
import { requireRole } from '@apotsa/auth'
import { createAdminClient } from '@apotsa/auth/admin'
import { logAudit } from '@/lib/audit'

const HR_MANAGERS = ['admin', 'hr_admin']

const SYSTEM_ROLES = ['employee', 'department_head', 'finance_manager', 'hr_admin', 'admin'] as const
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'intern'] as const

const EmployeeInputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().toLowerCase().email(),
  employeeCode: z.string().trim().min(1, 'Employee code is required'),
  role: z.enum(SYSTEM_ROLES).default('employee'),
  employmentType: z.enum(EMPLOYMENT_TYPES).default('full_time'),
  dateOfJoining: z.string().min(1, 'Date of joining is required'),
  departmentId: z.string().trim().optional().nullable(),
  designationId: z.string().trim().optional().nullable(),
  branchId: z.string().trim().optional().nullable(),
  reportingManagerId: z.string().trim().optional().nullable(),
})

function genPassword(): string {
  return randomBytes(12).toString('base64url')
}

function nullable(value?: string | null): string | null {
  return value && value.trim() ? value.trim() : null
}

export async function createEmployee(input: z.infer<typeof EmployeeInputSchema>) {
  const actor = await requireRole(HR_MANAGERS)
  const data = EmployeeInputSchema.parse(input)

  const existingCode = await db
    .select({ id: employeeProfiles.id })
    .from(employeeProfiles)
    .where(and(eq(employeeProfiles.companyId, actor.companyId), eq(employeeProfiles.employeeCode, data.employeeCode)))
    .limit(1)
  if (existingCode[0]) throw new Error('Employee code already in use')

  const password = genPassword()
  const admin = createAdminClient()
  const { data: authData, error } = await admin.auth.admin.createUser({
    email: data.email,
    password,
    email_confirm: true,
    user_metadata: { name: data.name },
  })
  if (error || !authData.user) {
    throw new Error(error?.message || 'Failed to create the login account')
  }

  const userId = createId()
  await db.insert(users).values({
    id: userId,
    supabaseUserId: authData.user.id,
    companyId: actor.companyId,
    email: data.email,
    name: data.name,
    role: data.role,
    departmentId: nullable(data.departmentId),
    mustChangePassword: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await db.insert(employeeProfiles).values({
    id: createId(),
    companyId: actor.companyId,
    userId,
    employeeCode: data.employeeCode,
    dateOfJoining: data.dateOfJoining,
    employmentType: data.employmentType,
    employmentStatus: 'active',
    departmentId: nullable(data.departmentId),
    designationId: nullable(data.designationId),
    branchId: nullable(data.branchId),
    reportingManagerId: nullable(data.reportingManagerId),
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'employee.create',
    entityType: 'employee_profile',
    entityId: userId,
    metadata: { email: data.email, employeeCode: data.employeeCode },
  })

  revalidatePath('/people')
  return { tempPassword: password, email: data.email }
}

const EmployeeUpdateSchema = z.object({
  userId: z.string().min(1),
  name: z.string().trim().min(1).optional(),
  role: z.enum(SYSTEM_ROLES).optional(),
  employmentType: z.enum(EMPLOYMENT_TYPES).optional(),
  departmentId: z.string().trim().optional().nullable(),
  designationId: z.string().trim().optional().nullable(),
  branchId: z.string().trim().optional().nullable(),
  businessUnitId: z.string().trim().optional().nullable(),
  gradeId: z.string().trim().optional().nullable(),
  shiftId: z.string().trim().optional().nullable(),
  reportingManagerId: z.string().trim().optional().nullable(),
  personalEmail: z.string().trim().optional().nullable(),
  personalPhone: z.string().trim().optional().nullable(),
  panNumber: z.string().trim().optional().nullable(),
  aadhaarNumber: z.string().trim().optional().nullable(),
  uan: z.string().trim().optional().nullable(),
  pfNumber: z.string().trim().optional().nullable(),
  esicNumber: z.string().trim().optional().nullable(),
})

export async function updateEmployee(input: z.infer<typeof EmployeeUpdateSchema>) {
  const actor = await requireRole(HR_MANAGERS)
  const data = EmployeeUpdateSchema.parse(input)

  const [profile] = await db
    .select()
    .from(employeeProfiles)
    .where(and(eq(employeeProfiles.userId, data.userId), eq(employeeProfiles.companyId, actor.companyId)))
    .limit(1)
  if (!profile) throw new Error('Employee not found')

  if (data.name || data.role || data.departmentId !== undefined) {
    await db
      .update(users)
      .set({
        ...(data.name ? { name: data.name } : {}),
        ...(data.role ? { role: data.role } : {}),
        ...(data.departmentId !== undefined ? { departmentId: nullable(data.departmentId) } : {}),
        updatedAt: new Date(),
      })
      .where(eq(users.id, data.userId))
  }

  await db
    .update(employeeProfiles)
    .set({
      ...(data.employmentType ? { employmentType: data.employmentType } : {}),
      ...(data.departmentId !== undefined ? { departmentId: nullable(data.departmentId) } : {}),
      ...(data.designationId !== undefined ? { designationId: nullable(data.designationId) } : {}),
      ...(data.branchId !== undefined ? { branchId: nullable(data.branchId) } : {}),
      ...(data.businessUnitId !== undefined ? { businessUnitId: nullable(data.businessUnitId) } : {}),
      ...(data.gradeId !== undefined ? { gradeId: nullable(data.gradeId) } : {}),
      ...(data.shiftId !== undefined ? { shiftId: nullable(data.shiftId) } : {}),
      ...(data.reportingManagerId !== undefined ? { reportingManagerId: nullable(data.reportingManagerId) } : {}),
      ...(data.personalEmail !== undefined ? { personalEmail: nullable(data.personalEmail) } : {}),
      ...(data.personalPhone !== undefined ? { personalPhone: nullable(data.personalPhone) } : {}),
      ...(data.panNumber !== undefined ? { panNumber: nullable(data.panNumber) } : {}),
      ...(data.aadhaarNumber !== undefined ? { aadhaarNumber: nullable(data.aadhaarNumber) } : {}),
      ...(data.uan !== undefined ? { uan: nullable(data.uan) } : {}),
      ...(data.pfNumber !== undefined ? { pfNumber: nullable(data.pfNumber) } : {}),
      ...(data.esicNumber !== undefined ? { esicNumber: nullable(data.esicNumber) } : {}),
      updatedAt: new Date(),
    })
    .where(eq(employeeProfiles.id, profile.id))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'employee.update',
    entityType: 'employee_profile',
    entityId: data.userId,
  })

  revalidatePath('/people')
  revalidatePath(`/people/${data.userId}`)
}

export async function offboardEmployee(userId: string, lastWorkingDate: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [profile] = await db
    .select()
    .from(employeeProfiles)
    .where(and(eq(employeeProfiles.userId, userId), eq(employeeProfiles.companyId, actor.companyId)))
    .limit(1)
  if (!profile) throw new Error('Employee not found')
  if (userId === actor.id) throw new Error('Cannot offboard yourself')

  await db
    .update(employeeProfiles)
    .set({ employmentStatus: 'resigned', lastWorkingDate, updatedAt: new Date() })
    .where(eq(employeeProfiles.id, profile.id))

  await db
    .update(users)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(users.id, userId))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'employee.offboard',
    entityType: 'employee_profile',
    entityId: userId,
    metadata: { lastWorkingDate },
  })

  revalidatePath('/people')
}

const CsvRowSchema = EmployeeInputSchema.omit({ departmentId: true, designationId: true, branchId: true, reportingManagerId: true }).extend({
  department: z.string().trim().optional(),
})

export async function bulkImportEmployees(rows: unknown[]) {
  const actor = await requireRole(HR_MANAGERS)

  const depts = await db
    .select({ id: departments.id, name: departments.name })
    .from(departments)
    .where(eq(departments.companyId, actor.companyId))
  const deptByName = new Map(depts.map((d) => [d.name.toLowerCase(), d.id]))

  const results: { row: number; email: string; ok: boolean; error?: string }[] = []

  for (let i = 0; i < rows.length; i++) {
    const raw = rows[i] as Record<string, string>
    try {
      const parsed = CsvRowSchema.parse(raw)
      const departmentId = parsed.department ? deptByName.get(parsed.department.toLowerCase()) ?? null : null
      await createEmployee({ ...parsed, departmentId })
      results.push({ row: i + 1, email: parsed.email, ok: true })
    } catch (err) {
      results.push({
        row: i + 1,
        email: typeof raw?.email === 'string' ? raw.email : '',
        ok: false,
        error: err instanceof Error ? err.message : 'Invalid row',
      })
    }
  }

  revalidatePath('/people')
  return results
}
