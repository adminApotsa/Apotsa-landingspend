import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireUser: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'employee' })),
  requireRole: vi.fn(),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
vi.mock('@/lib/documents-storage', () => ({
  getSignedDocumentUrl: vi.fn(async () => 'https://signed.example/doc'),
  deleteDocumentFile: vi.fn(async () => {}),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

vi.mock('@apotsa/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apotsa/db')>()
  return {
    ...actual,
    db: {
      select: () => {
        const b: Record<string, unknown> = {
          from: () => b,
          where: () => b,
          limit: () => Promise.resolve(h.selectQueue.shift() ?? []),
        }
        return b
      },
      delete: () => ({ where: () => Promise.resolve() }),
    },
  }
})

import { getDocumentDownloadUrl, deleteDocument } from '@/app/actions/documents'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS documents — tenant isolation', () => {
  it('rejects fetching a download URL for a document in another company', async () => {
    h.selectQueue = [[{ id: 'd1', companyId: 'C2', userId: 'u1', uploadedById: 'u1', storagePath: 'u1/x.pdf' }]]
    await expect(getDocumentDownloadUrl('d1')).rejects.toThrow('Document not found')
  })

  it('rejects an employee viewing a colleague\'s private document', async () => {
    h.selectQueue = [[{ id: 'd1', companyId: 'C1', userId: 'someoneElse', uploadedById: 'someoneElse', storagePath: 'x/y.pdf' }]]
    await expect(getDocumentDownloadUrl('d1')).rejects.toThrow('Not authorized')
  })

  it('allows viewing a company-wide policy document', async () => {
    h.selectQueue = [[{ id: 'd1', companyId: 'C1', userId: null, uploadedById: 'hr1', storagePath: 'hr1/policy.pdf' }]]
    await expect(getDocumentDownloadUrl('d1')).resolves.toBe('https://signed.example/doc')
  })

  it('rejects deleting a document the actor neither owns nor uploaded', async () => {
    h.selectQueue = [[{ id: 'd1', companyId: 'C1', userId: 'someoneElse', uploadedById: 'someoneElse', storagePath: 'x/y.pdf' }]]
    await expect(deleteDocument('d1')).rejects.toThrow('Not authorized')
  })
})
