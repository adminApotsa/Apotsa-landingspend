'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and, isNull } from 'drizzle-orm'
import { db, assets, assetAssignments } from '@apotsa/db'
import { requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'

const HR_MANAGERS = ['admin', 'hr_admin']

export async function createAsset(name: string, category: string, serialNumber?: string) {
  const actor = await requireRole(HR_MANAGERS)
  if (!name.trim() || !category.trim()) throw new Error('Name and category are required')

  const id = createId()
  await db.insert(assets).values({
    id,
    companyId: actor.companyId,
    name: name.trim(),
    category: category.trim(),
    serialNumber: serialNumber?.trim() || null,
    status: 'available',
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  revalidatePath('/hr-ops')
  return { id }
}

export async function deleteAsset(id: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [asset] = await db.select().from(assets).where(and(eq(assets.id, id), eq(assets.companyId, actor.companyId))).limit(1)
  if (!asset) throw new Error('Asset not found')
  if (asset.status === 'assigned') throw new Error('Return the asset before removing it')

  await db.delete(assets).where(eq(assets.id, id))
  revalidatePath('/hr-ops')
}

export async function assignAsset(assetId: string, userId: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [asset] = await db.select().from(assets).where(and(eq(assets.id, assetId), eq(assets.companyId, actor.companyId))).limit(1)
  if (!asset) throw new Error('Asset not found')
  if (asset.status !== 'available') throw new Error('Asset is not available')

  await db.insert(assetAssignments).values({
    id: createId(),
    companyId: actor.companyId,
    assetId,
    userId,
    assignedAt: new Date(),
    createdAt: new Date(),
  })
  await db.update(assets).set({ status: 'assigned', updatedAt: new Date() }).where(eq(assets.id, assetId))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'asset.assign', entityType: 'asset', entityId: assetId, metadata: { userId } })
  await notify({ userId, type: 'asset.assigned', title: 'Asset assigned', body: `${asset.name} has been assigned to you.`, link: '/hr-ops' })

  revalidatePath('/hr-ops')
}

export async function returnAsset(assignmentId: string, condition?: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [assignment] = await db
    .select()
    .from(assetAssignments)
    .where(and(eq(assetAssignments.id, assignmentId), eq(assetAssignments.companyId, actor.companyId), isNull(assetAssignments.returnedAt)))
    .limit(1)
  if (!assignment) throw new Error('Active assignment not found')

  await db.update(assetAssignments).set({ returnedAt: new Date(), condition: condition?.trim() || null }).where(eq(assetAssignments.id, assignmentId))
  await db.update(assets).set({ status: 'available', updatedAt: new Date() }).where(eq(assets.id, assignment.assetId))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'asset.return', entityType: 'asset', entityId: assignment.assetId })

  revalidatePath('/hr-ops')
}
