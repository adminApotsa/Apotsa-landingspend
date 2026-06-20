import { requireUser } from '@apotsa/auth'
import { db, leaveTypes, leaveBalances, leaveRequests, holidays, users } from '@apotsa/db'
import { eq, and, desc, gte } from 'drizzle-orm'
import { LeaveClient } from './LeaveClient'

export default async function LeavePage() {
  const user = await requireUser()
  const canManage = user.role === 'admin' || user.role === 'hr_admin'
  const year = new Date().getFullYear()
  const todayStr = new Date().toISOString().slice(0, 10)

  let types: Array<{ id: string; name: string; code: string | null; annualQuotaDays: number; carryForwardLimitDays: number; isPaid: boolean }> = []
  let balances: Array<{ leaveTypeId: string; leaveTypeName: string; allocatedDays: number; usedDays: number; carriedForwardDays: number }> = []
  let myRequests: Array<{ id: string; leaveTypeName: string; startDate: string; endDate: string; totalDays: number; status: string; reason: string | null }> = []
  let pendingRequests: Array<{ id: string; userId: string; userName: string; leaveTypeName: string; startDate: string; endDate: string; totalDays: number; reason: string | null }> = []
  let upcomingHolidays: Array<{ id: string; name: string; date: string }> = []
  let employeeOptions: Array<{ id: string; name: string }> = []

  try {
    types = await db.select().from(leaveTypes).where(eq(leaveTypes.companyId, user.companyId)).orderBy(leaveTypes.name)

    const balanceRows = await db
      .select({
        leaveTypeId: leaveBalances.leaveTypeId,
        leaveTypeName: leaveTypes.name,
        allocatedDays: leaveBalances.allocatedDays,
        usedDays: leaveBalances.usedDays,
        carriedForwardDays: leaveBalances.carriedForwardDays,
      })
      .from(leaveBalances)
      .innerJoin(leaveTypes, eq(leaveBalances.leaveTypeId, leaveTypes.id))
      .where(and(eq(leaveBalances.userId, user.id), eq(leaveBalances.year, year)))
    balances = balanceRows

    const requestRows = await db
      .select({
        id: leaveRequests.id,
        leaveTypeName: leaveTypes.name,
        startDate: leaveRequests.startDate,
        endDate: leaveRequests.endDate,
        totalDays: leaveRequests.totalDays,
        status: leaveRequests.status,
        reason: leaveRequests.reason,
      })
      .from(leaveRequests)
      .innerJoin(leaveTypes, eq(leaveRequests.leaveTypeId, leaveTypes.id))
      .where(eq(leaveRequests.userId, user.id))
      .orderBy(desc(leaveRequests.createdAt))
      .limit(30)
    myRequests = requestRows

    upcomingHolidays = await db
      .select({ id: holidays.id, name: holidays.name, date: holidays.date })
      .from(holidays)
      .where(and(eq(holidays.companyId, user.companyId), gte(holidays.date, todayStr)))
      .orderBy(holidays.date)

    if (canManage) {
      const pendingRows = await db
        .select({
          id: leaveRequests.id,
          userId: leaveRequests.userId,
          userName: users.name,
          leaveTypeName: leaveTypes.name,
          startDate: leaveRequests.startDate,
          endDate: leaveRequests.endDate,
          totalDays: leaveRequests.totalDays,
          reason: leaveRequests.reason,
        })
        .from(leaveRequests)
        .innerJoin(leaveTypes, eq(leaveRequests.leaveTypeId, leaveTypes.id))
        .innerJoin(users, eq(leaveRequests.userId, users.id))
        .where(and(eq(leaveRequests.companyId, user.companyId), eq(leaveRequests.status, 'pending')))
        .orderBy(desc(leaveRequests.createdAt))
      pendingRequests = pendingRows

      employeeOptions = await db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(eq(users.companyId, user.companyId))
        .orderBy(users.name)
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Leave</h1>
        <p className="text-stone-500 mt-1 text-sm">Apply for leave, track balances, and review requests.</p>
      </div>
      <LeaveClient
        types={types}
        balances={balances}
        myRequests={myRequests}
        pendingRequests={pendingRequests}
        upcomingHolidays={upcomingHolidays}
        employeeOptions={employeeOptions}
        canManage={canManage}
        year={year}
      />
    </div>
  )
}
