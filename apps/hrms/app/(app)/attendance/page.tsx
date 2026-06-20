import { requireUser } from '@apotsa/auth'
import { db, attendance, attendanceRegularizations, users } from '@apotsa/db'
import { eq, and, desc, isNull, gte } from 'drizzle-orm'
import { AttendanceClient } from './AttendanceClient'

export default async function AttendancePage() {
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'
  const today = new Date().toISOString().slice(0, 10)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

  let todayRecord: typeof attendance.$inferSelect | null = null
  let history: (typeof attendance.$inferSelect)[] = []
  let pendingRequests: Array<{ id: string; userId: string; userName: string; date: string; reason: string; createdAt: Date }> = []
  let teamToday: Array<{ userId: string; userName: string; status: string | null; checkInAt: Date | null; checkOutAt: Date | null }> = []

  try {
    const [t] = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, user.id), eq(attendance.date, today)))
      .limit(1)
    todayRecord = t ?? null

    history = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, user.id), gte(attendance.date, thirtyDaysAgo)))
      .orderBy(desc(attendance.date))
      .limit(30)

    if (canManage) {
      const reqRows = await db
        .select({
          id: attendanceRegularizations.id,
          userId: attendanceRegularizations.userId,
          userName: users.name,
          date: attendanceRegularizations.date,
          reason: attendanceRegularizations.reason,
          createdAt: attendanceRegularizations.createdAt,
        })
        .from(attendanceRegularizations)
        .innerJoin(users, eq(attendanceRegularizations.userId, users.id))
        .where(and(eq(attendanceRegularizations.companyId, user.companyId), eq(attendanceRegularizations.status, 'pending')))
        .orderBy(desc(attendanceRegularizations.createdAt))
      pendingRequests = reqRows

      const teamRows = await db
        .select({
          userId: users.id,
          userName: users.name,
          status: attendance.status,
          checkInAt: attendance.checkInAt,
          checkOutAt: attendance.checkOutAt,
        })
        .from(users)
        .leftJoin(attendance, and(eq(attendance.userId, users.id), eq(attendance.date, today)))
        .where(and(eq(users.companyId, user.companyId), isNull(users.deletedAt)))
        .orderBy(users.name)
      teamToday = teamRows
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Attendance</h1>
        <p className="text-stone-500 mt-1 text-sm">Clock in/out is validated against your company&apos;s registered office locations.</p>
      </div>
      <AttendanceClient
        todayRecord={todayRecord}
        history={history}
        canManage={canManage}
        pendingRequests={pendingRequests}
        teamToday={teamToday}
      />
    </div>
  )
}
