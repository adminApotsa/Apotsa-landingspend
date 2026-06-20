import { requireUser } from '@apotsa/auth'
import { db, attendanceRegularizations, leaveRequests, leaveTypes, users, performanceReviews, performanceReviewCycles } from '@apotsa/db'
import { eq, and, desc } from 'drizzle-orm'
import { ApprovalsClient } from './ApprovalsClient'

export default async function ApprovalsPage() {
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'

  let pendingForReview: Array<{
    id: string
    kind: 'attendance' | 'leave'
    userName: string
    summary: string
    createdAt: Date
  }> = []
  let myPending: Array<{ id: string; kind: 'attendance' | 'leave'; summary: string; createdAt: Date }> = []
  let reviewsToSubmit: Array<{ id: string; employeeName: string; cycleName: string }> = []
  let reviewsToAcknowledge: Array<{ id: string; cycleName: string; rating: number | null; strengths: string | null; improvements: string | null }> = []

  try {
    if (canManage) {
      const regs = await db
        .select({ id: attendanceRegularizations.id, userName: users.name, date: attendanceRegularizations.date, reason: attendanceRegularizations.reason, createdAt: attendanceRegularizations.createdAt })
        .from(attendanceRegularizations)
        .innerJoin(users, eq(attendanceRegularizations.userId, users.id))
        .where(and(eq(attendanceRegularizations.companyId, user.companyId), eq(attendanceRegularizations.status, 'pending')))
        .orderBy(desc(attendanceRegularizations.createdAt))

      const leaves = await db
        .select({ id: leaveRequests.id, userName: users.name, leaveTypeName: leaveTypes.name, startDate: leaveRequests.startDate, endDate: leaveRequests.endDate, totalDays: leaveRequests.totalDays, createdAt: leaveRequests.createdAt })
        .from(leaveRequests)
        .innerJoin(users, eq(leaveRequests.userId, users.id))
        .innerJoin(leaveTypes, eq(leaveRequests.leaveTypeId, leaveTypes.id))
        .where(and(eq(leaveRequests.companyId, user.companyId), eq(leaveRequests.status, 'pending')))
        .orderBy(desc(leaveRequests.createdAt))

      pendingForReview = [
        ...regs.map((r) => ({ id: r.id, kind: 'attendance' as const, userName: r.userName, summary: `Attendance correction · ${r.date} · ${r.reason}`, createdAt: r.createdAt })),
        ...leaves.map((l) => ({ id: l.id, kind: 'leave' as const, userName: l.userName, summary: `${l.leaveTypeName} · ${l.startDate} – ${l.endDate} (${l.totalDays}d)`, createdAt: l.createdAt })),
      ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    }

    const myRegs = await db
      .select({ id: attendanceRegularizations.id, date: attendanceRegularizations.date, reason: attendanceRegularizations.reason, createdAt: attendanceRegularizations.createdAt })
      .from(attendanceRegularizations)
      .where(and(eq(attendanceRegularizations.userId, user.id), eq(attendanceRegularizations.status, 'pending')))

    const myLeaves = await db
      .select({ id: leaveRequests.id, leaveTypeName: leaveTypes.name, startDate: leaveRequests.startDate, endDate: leaveRequests.endDate, totalDays: leaveRequests.totalDays, createdAt: leaveRequests.createdAt })
      .from(leaveRequests)
      .innerJoin(leaveTypes, eq(leaveRequests.leaveTypeId, leaveTypes.id))
      .where(and(eq(leaveRequests.userId, user.id), eq(leaveRequests.status, 'pending')))

    myPending = [
      ...myRegs.map((r) => ({ id: r.id, kind: 'attendance' as const, summary: `Attendance correction · ${r.date} · ${r.reason}`, createdAt: r.createdAt })),
      ...myLeaves.map((l) => ({ id: l.id, kind: 'leave' as const, summary: `${l.leaveTypeName} · ${l.startDate} – ${l.endDate} (${l.totalDays}d)`, createdAt: l.createdAt })),
    ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

    const toSubmit = await db
      .select({ id: performanceReviews.id, employeeName: users.name, cycleName: performanceReviewCycles.name })
      .from(performanceReviews)
      .innerJoin(users, eq(performanceReviews.userId, users.id))
      .innerJoin(performanceReviewCycles, eq(performanceReviews.cycleId, performanceReviewCycles.id))
      .where(and(eq(performanceReviews.reviewerId, user.id), eq(performanceReviews.status, 'draft')))
    reviewsToSubmit = toSubmit

    const toAcknowledge = await db
      .select({ id: performanceReviews.id, cycleName: performanceReviewCycles.name, rating: performanceReviews.rating, strengths: performanceReviews.strengths, improvements: performanceReviews.improvements })
      .from(performanceReviews)
      .innerJoin(performanceReviewCycles, eq(performanceReviews.cycleId, performanceReviewCycles.id))
      .where(and(eq(performanceReviews.userId, user.id), eq(performanceReviews.status, 'submitted')))
    reviewsToAcknowledge = toAcknowledge
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Approvals</h1>
        <p className="text-stone-500 mt-1 text-sm">Attendance corrections, leave requests, and performance reviews in one inbox.</p>
      </div>
      <ApprovalsClient
        pendingForReview={pendingForReview}
        myPending={myPending}
        canManage={canManage}
        reviewsToSubmit={reviewsToSubmit}
        reviewsToAcknowledge={reviewsToAcknowledge}
      />
    </div>
  )
}
