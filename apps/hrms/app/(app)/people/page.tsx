import { requireUser } from '@apotsa/auth'
import { db, users, employeeProfiles, departments, designations, branches } from '@apotsa/db'
import { eq, and, isNull, ilike, or, count, gte } from 'drizzle-orm'
import { PeopleClient } from './PeopleClient'

const PAGE_SIZE = 20

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; department?: string; status?: string; page?: string }>
}) {
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const departmentFilter = params.department ?? ''
  const statusFilter = params.status ?? ''
  const page = Math.max(1, Number(params.page) || 1)

  let employees: Array<{
    id: string
    name: string
    email: string
    role: string
    employeeCode: string | null
    employmentType: string | null
    employmentStatus: string | null
    departmentName: string | null
    designationName: string | null
    branchName: string | null
    dateOfJoining: string | null
  }> = []
  let total = 0
  let departmentOptions: Array<{ id: string; name: string }> = []
  let designationOptions: Array<{ id: string; name: string }> = []
  let branchOptions: Array<{ id: string; name: string }> = []
  let managerOptions: Array<{ id: string; name: string }> = []
  let kpis = { total: 0, active: 0, onProbation: 0, newThisMonth: 0 }

  try {
    const filters = [eq(users.companyId, user.companyId), isNull(users.deletedAt)]
    if (q) {
      filters.push(
        or(
          ilike(users.name, `%${q}%`),
          ilike(users.email, `%${q}%`),
          ilike(employeeProfiles.employeeCode, `%${q}%`)
        )!
      )
    }
    if (departmentFilter) filters.push(eq(users.departmentId, departmentFilter))
    if (statusFilter) filters.push(eq(employeeProfiles.employmentStatus, statusFilter as 'active' | 'on_leave' | 'resigned' | 'terminated'))

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        employeeCode: employeeProfiles.employeeCode,
        employmentType: employeeProfiles.employmentType,
        employmentStatus: employeeProfiles.employmentStatus,
        departmentName: departments.name,
        designationName: designations.name,
        branchName: branches.name,
        dateOfJoining: employeeProfiles.dateOfJoining,
      })
      .from(users)
      .leftJoin(employeeProfiles, eq(employeeProfiles.userId, users.id))
      .leftJoin(departments, eq(users.departmentId, departments.id))
      .leftJoin(designations, eq(employeeProfiles.designationId, designations.id))
      .leftJoin(branches, eq(employeeProfiles.branchId, branches.id))
      .where(and(...filters))
      .orderBy(users.name)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE)

    employees = rows

    const [{ value: totalCount }] = await db
      .select({ value: count() })
      .from(users)
      .leftJoin(employeeProfiles, eq(employeeProfiles.userId, users.id))
      .where(and(...filters))
    total = totalCount

    departmentOptions = await db
      .select({ id: departments.id, name: departments.name })
      .from(departments)
      .where(eq(departments.companyId, user.companyId))

    designationOptions = await db
      .select({ id: designations.id, name: designations.name })
      .from(designations)
      .where(eq(designations.companyId, user.companyId))

    branchOptions = await db
      .select({ id: branches.id, name: branches.name })
      .from(branches)
      .where(eq(branches.companyId, user.companyId))

    managerOptions = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(and(eq(users.companyId, user.companyId), isNull(users.deletedAt)))
      .orderBy(users.name)

    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)
    const startOfMonthStr = startOfMonth.toISOString().slice(0, 10)

    const [{ value: activeCount }] = await db
      .select({ value: count() })
      .from(employeeProfiles)
      .where(and(eq(employeeProfiles.companyId, user.companyId), eq(employeeProfiles.employmentStatus, 'active')))

    const [{ value: probationCount }] = await db
      .select({ value: count() })
      .from(employeeProfiles)
      .where(and(eq(employeeProfiles.companyId, user.companyId), gte(employeeProfiles.probationEndDate, new Date().toISOString().slice(0, 10))))

    const [{ value: newCount }] = await db
      .select({ value: count() })
      .from(employeeProfiles)
      .where(and(eq(employeeProfiles.companyId, user.companyId), gte(employeeProfiles.dateOfJoining, startOfMonthStr)))

    kpis = { total, active: activeCount, onProbation: probationCount, newThisMonth: newCount }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">People</h1>
          <p className="text-stone-500 mt-1 text-sm">{total} employees</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total employees', value: kpis.total },
          { label: 'Active', value: kpis.active },
          { label: 'On probation', value: kpis.onProbation },
          { label: 'New this month', value: kpis.newThisMonth },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-stone-200 rounded-2xl p-5">
            <p className="text-stone-500 text-sm">{stat.label}</p>
            <p className="text-2xl font-semibold text-stone-900 mt-1 tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <PeopleClient
        employees={employees}
        total={total}
        page={page}
        pageSize={PAGE_SIZE}
        query={q}
        departmentFilter={departmentFilter}
        statusFilter={statusFilter}
        canManage={canManage}
        departmentOptions={departmentOptions}
        designationOptions={designationOptions}
        branchOptions={branchOptions}
        managerOptions={managerOptions}
      />
    </div>
  )
}
