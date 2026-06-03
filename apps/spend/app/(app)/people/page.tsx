import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { users as usersTable, departments, invites } from '@/lib/db/schema'
import { eq, and, isNull, desc } from 'drizzle-orm'
import { PeopleClient } from './PeopleClient'

export default async function PeoplePage() {
  const user = await requireRole(['admin'])

  let people: Array<{
    id: string; name: string; email: string; role: string;
    departmentName: string | null; createdAt: Date; isYou: boolean;
  }> = []

  let pendingInvites: Array<{
    id: string; email: string; role: string; expiresAt: Date; createdAt: Date;
    inviteUrl: string;
  }> = []

  let deptList: Array<{ id: string; name: string }> = []

  try {
    const peopleData = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        role: usersTable.role,
        departmentName: departments.name,
        createdAt: usersTable.createdAt,
      })
      .from(usersTable)
      .leftJoin(departments, eq(usersTable.departmentId, departments.id))
      .where(and(eq(usersTable.companyId, user.companyId), isNull(usersTable.deletedAt)))
      .orderBy(usersTable.name)

    people = peopleData.map(p => ({
      id: p.id,
      name: p.name,
      email: p.email,
      role: p.role,
      departmentName: p.departmentName ?? null,
      createdAt: p.createdAt,
      isYou: p.id === user.id,
    }))

    const inviteData = await db
      .select()
      .from(invites)
      .where(and(eq(invites.companyId, user.companyId), isNull(invites.acceptedAt), isNull(invites.revokedAt)))
      .orderBy(desc(invites.createdAt))
      .limit(50)

    pendingInvites = inviteData
      .filter(i => i.expiresAt > new Date())
      .map(i => ({
        id: i.id,
        email: i.email,
        role: i.role,
        expiresAt: i.expiresAt,
        createdAt: i.createdAt,
        inviteUrl: `${process.env.NEXT_PUBLIC_HUB_URL}/invite/${i.token}`,
      }))

    deptList = await db
      .select({ id: departments.id, name: departments.name })
      .from(departments)
      .where(eq(departments.companyId, user.companyId))
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">People</h1>
          <p className="text-stone-500 mt-1 text-sm">{people.length} members · {pendingInvites.length} pending invites</p>
        </div>
      </div>
      <PeopleClient people={people} pendingInvites={pendingInvites} departments={deptList} />
    </div>
  )
}
