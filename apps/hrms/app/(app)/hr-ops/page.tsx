import { requireRole } from '@apotsa/auth'
import {
  db, employeeProfiles, users, departments, performanceReviewCycles, performanceReviews,
  assets, assetAssignments, attendance, leaveRequests, leaveTypes, payrollRuns,
} from '@apotsa/db'
import { eq, and, isNull, isNotNull, desc, gte, count, sum } from 'drizzle-orm'
import { HrOpsClient } from './HrOpsClient'

export default async function HrOpsPage() {
  const user = await requireRole(['admin', 'hr_admin'])

  let onProbation: Array<{ userId: string; name: string; probationEndDate: string | null; dateOfJoining: string }> = []
  let cycles: Array<{ id: string; name: string; startDate: string; endDate: string; status: string }> = []
  let reviews: Array<{ id: string; cycleId: string; cycleName: string; userName: string; reviewerName: string; rating: number | null; status: string }> = []
  let employeeOptions: Array<{ id: string; name: string }> = []
  let assetList: Array<{ id: string; name: string; category: string; serialNumber: string | null; status: string; assignedToName: string | null; assignmentId: string | null }> = []
  let headcountByDept: Array<{ name: string; value: number }> = []
  let statusBreakdown: Array<{ status: string; value: number }> = []
  let attendanceThisMonth: { present: number; total: number } = { present: 0, total: 0 }
  let leaveByType: Array<{ name: string; days: number }> = []
  let payrollTrend: Array<{ label: string; netPaise: number }> = []

  try {
    const probationRows = await db
      .select({ userId: employeeProfiles.userId, name: users.name, probationEndDate: employeeProfiles.probationEndDate, dateOfJoining: employeeProfiles.dateOfJoining })
      .from(employeeProfiles)
      .innerJoin(users, eq(employeeProfiles.userId, users.id))
      .where(and(eq(employeeProfiles.companyId, user.companyId), isNotNull(employeeProfiles.probationEndDate), isNull(employeeProfiles.confirmationDate)))
      .orderBy(employeeProfiles.probationEndDate)
    onProbation = probationRows

    cycles = await db
      .select({ id: performanceReviewCycles.id, name: performanceReviewCycles.name, startDate: performanceReviewCycles.startDate, endDate: performanceReviewCycles.endDate, status: performanceReviewCycles.status })
      .from(performanceReviewCycles)
      .where(eq(performanceReviewCycles.companyId, user.companyId))
      .orderBy(desc(performanceReviewCycles.startDate))

    const reviewRows = await db
      .select({
        id: performanceReviews.id,
        cycleId: performanceReviews.cycleId,
        cycleName: performanceReviewCycles.name,
        userName: users.name,
        rating: performanceReviews.rating,
        status: performanceReviews.status,
        reviewerId: performanceReviews.reviewerId,
      })
      .from(performanceReviews)
      .innerJoin(performanceReviewCycles, eq(performanceReviews.cycleId, performanceReviewCycles.id))
      .innerJoin(users, eq(performanceReviews.userId, users.id))
      .where(eq(performanceReviews.companyId, user.companyId))
      .orderBy(desc(performanceReviews.createdAt))

    const reviewerNames = await db.select({ id: users.id, name: users.name }).from(users).where(eq(users.companyId, user.companyId))
    const nameById = new Map(reviewerNames.map((r) => [r.id, r.name]))
    reviews = reviewRows.map((r) => ({ ...r, reviewerName: nameById.get(r.reviewerId) ?? '—' }))

    employeeOptions = await db
      .select({ id: users.id, name: users.name })
      .from(users)
      .where(and(eq(users.companyId, user.companyId), isNull(users.deletedAt)))
      .orderBy(users.name)

    const assetRows = await db
      .select({ id: assets.id, name: assets.name, category: assets.category, serialNumber: assets.serialNumber, status: assets.status })
      .from(assets)
      .where(eq(assets.companyId, user.companyId))
      .orderBy(assets.name)

    const activeAssignments = await db
      .select({ id: assetAssignments.id, assetId: assetAssignments.assetId, userId: assetAssignments.userId })
      .from(assetAssignments)
      .where(and(eq(assetAssignments.companyId, user.companyId), isNull(assetAssignments.returnedAt)))

    const employeeNameById = new Map(employeeOptions.map((e) => [e.id, e.name]))
    const assignmentByAssetId = new Map(activeAssignments.map((a) => [a.assetId, a]))
    assetList = assetRows.map((a) => {
      const assignment = assignmentByAssetId.get(a.id)
      return { ...a, assignedToName: assignment ? employeeNameById.get(assignment.userId) ?? '—' : null, assignmentId: assignment?.id ?? null }
    })

    // ─── Reports ────────────────────────────────────────────────────────────
    const deptRows = await db
      .select({ name: departments.name, value: count() })
      .from(employeeProfiles)
      .leftJoin(departments, eq(employeeProfiles.departmentId, departments.id))
      .where(and(eq(employeeProfiles.companyId, user.companyId), eq(employeeProfiles.employmentStatus, 'active')))
      .groupBy(departments.name)
    headcountByDept = deptRows.map((d) => ({ name: d.name ?? 'Unassigned', value: d.value }))

    statusBreakdown = await db
      .select({ status: employeeProfiles.employmentStatus, value: count() })
      .from(employeeProfiles)
      .where(eq(employeeProfiles.companyId, user.companyId))
      .groupBy(employeeProfiles.employmentStatus)

    const now = new Date()
    const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
    const attendanceRows = await db
      .select({ status: attendance.status, value: count() })
      .from(attendance)
      .where(and(eq(attendance.companyId, user.companyId), gte(attendance.date, monthStart)))
      .groupBy(attendance.status)
    attendanceThisMonth = attendanceRows.reduce(
      (acc, r) => ({ present: acc.present + (r.status === 'present' ? r.value : 0), total: acc.total + r.value }),
      { present: 0, total: 0 }
    )

    const yearStart = `${now.getFullYear()}-01-01`
    const leaveRows = await db
      .select({ name: leaveTypes.name, days: sum(leaveRequests.totalDays) })
      .from(leaveRequests)
      .innerJoin(leaveTypes, eq(leaveRequests.leaveTypeId, leaveTypes.id))
      .where(and(eq(leaveRequests.companyId, user.companyId), eq(leaveRequests.status, 'approved'), gte(leaveRequests.startDate, yearStart)))
      .groupBy(leaveTypes.name)
    leaveByType = leaveRows.map((r) => ({ name: r.name, days: Number(r.days ?? 0) }))

    const trendRows = await db
      .select({ periodMonth: payrollRuns.periodMonth, periodYear: payrollRuns.periodYear, netPaise: payrollRuns.totalNetPaise })
      .from(payrollRuns)
      .where(eq(payrollRuns.companyId, user.companyId))
      .orderBy(desc(payrollRuns.periodYear), desc(payrollRuns.periodMonth))
      .limit(6)
    payrollTrend = trendRows.reverse().map((r) => ({ label: `${r.periodMonth}/${r.periodYear}`, netPaise: r.netPaise }))
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">HR Operations</h1>
        <p className="text-stone-500 mt-1 text-sm">Probation, performance reviews, assets, and reports.</p>
      </div>
      <HrOpsClient
        onProbation={onProbation}
        cycles={cycles}
        reviews={reviews}
        employeeOptions={employeeOptions}
        assetList={assetList}
        headcountByDept={headcountByDept}
        statusBreakdown={statusBreakdown}
        attendanceThisMonth={attendanceThisMonth}
        leaveByType={leaveByType}
        payrollTrend={payrollTrend}
      />
    </div>
  )
}
