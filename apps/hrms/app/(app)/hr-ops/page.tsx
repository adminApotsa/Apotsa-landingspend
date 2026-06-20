import { requireRole } from '@apotsa/auth'
import { db, employeeProfiles, users, performanceReviewCycles, performanceReviews } from '@apotsa/db'
import { eq, and, isNull, isNotNull, desc } from 'drizzle-orm'
import { HrOpsClient } from './HrOpsClient'

export default async function HrOpsPage() {
  const user = await requireRole(['admin', 'hr_admin'])

  let onProbation: Array<{ userId: string; name: string; probationEndDate: string | null; dateOfJoining: string }> = []
  let cycles: Array<{ id: string; name: string; startDate: string; endDate: string; status: string }> = []
  let reviews: Array<{ id: string; cycleId: string; cycleName: string; userName: string; reviewerName: string; rating: number | null; status: string }> = []
  let employeeOptions: Array<{ id: string; name: string }> = []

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
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">HR Operations</h1>
        <p className="text-stone-500 mt-1 text-sm">Probation, performance reviews, assets, and reports.</p>
      </div>
      <HrOpsClient onProbation={onProbation} cycles={cycles} reviews={reviews} employeeOptions={employeeOptions} />
    </div>
  )
}
