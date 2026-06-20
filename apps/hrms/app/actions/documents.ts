'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq } from 'drizzle-orm'
import { db, documents } from '@apotsa/db'
import { requireUser } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { getSignedDocumentUrl, deleteDocumentFile } from '@/lib/documents-storage'

const HR_MANAGERS = ['admin', 'hr_admin']

export async function createDocument(input: {
  userId: string | null
  category: 'kyc' | 'contract' | 'policy' | 'other'
  name: string
  storagePath: string
  mimeType?: string | null
  fileSizeBytes?: number | null
}) {
  const actor = await requireUser()
  const isHrManager = HR_MANAGERS.includes(actor.role)

  if (input.userId === null && !isHrManager) {
    throw new Error('Only HR can publish a company-wide document')
  }
  if (input.userId && input.userId !== actor.id && !isHrManager) {
    throw new Error('You can only upload your own documents')
  }
  if (!input.name.trim()) throw new Error('Name is required')

  const id = createId()
  await db.insert(documents).values({
    id,
    companyId: actor.companyId,
    userId: input.userId,
    uploadedById: actor.id,
    category: input.category,
    name: input.name.trim(),
    storagePath: input.storagePath,
    mimeType: input.mimeType ?? null,
    fileSizeBytes: input.fileSizeBytes ?? null,
    createdAt: new Date(),
  })

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'document.create',
    entityType: 'document',
    entityId: id,
    metadata: { category: input.category, forUserId: input.userId },
  })

  revalidatePath('/policies')
  if (input.userId) revalidatePath(`/people/${input.userId}`)
  return { id }
}

export async function getDocumentDownloadUrl(documentId: string): Promise<string> {
  const actor = await requireUser()

  const [doc] = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1)
  if (!doc || doc.companyId !== actor.companyId) throw new Error('Document not found')

  const isOwnerOrPublic = doc.userId === null || doc.userId === actor.id
  if (!isOwnerOrPublic && !HR_MANAGERS.includes(actor.role)) throw new Error('Not authorized to view this document')

  const url = await getSignedDocumentUrl(doc.storagePath)
  if (!url) throw new Error('Failed to generate a download link')
  return url
}

export async function deleteDocument(documentId: string) {
  const actor = await requireUser()

  const [doc] = await db.select().from(documents).where(eq(documents.id, documentId)).limit(1)
  if (!doc || doc.companyId !== actor.companyId) throw new Error('Document not found')

  const isOwner = doc.uploadedById === actor.id || doc.userId === actor.id
  if (!isOwner && !HR_MANAGERS.includes(actor.role)) throw new Error('Not authorized to delete this document')

  await db.delete(documents).where(eq(documents.id, documentId))
  await deleteDocumentFile(doc.storagePath)

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'document.delete',
    entityType: 'document',
    entityId: documentId,
  })

  revalidatePath('/policies')
  if (doc.userId) revalidatePath(`/people/${doc.userId}`)
}
