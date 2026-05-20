import { requireRole } from '@/lib/auth'
import { db } from '@/lib/db'
import { gstr2bUploads, gstReconciliations, expenses } from '@/lib/db/schema'
import { eq, and, desc } from 'drizzle-orm'
import { formatINR } from '@/lib/utils'
import { GSTClient } from './GSTClient'

export default async function GSTPage() {
  const user = await requireRole(['admin', 'finance_manager', 'department_head'])

  let uploads: Array<{ id: string; period: string; status: string; parsedRowCount: number | null; matchedCount: number | null; createdAt: Date }> = []
  let reconciliations: Array<{
    id: string; supplierGstin: string; supplierName: string; invoiceDate: string;
    totalValue: number; taxableValue: number; igst: number; cgst: number; sgst: number;
    matchScore: number; matchType: string; itcStatus: string; itcReason: string | null;
    vendor: string | null; amountPaise: number | null;
  }> = []
  let latestUploadId: string | null = null

  try {
    uploads = await db
      .select({
        id: gstr2bUploads.id,
        period: gstr2bUploads.period,
        status: gstr2bUploads.status,
        parsedRowCount: gstr2bUploads.parsedRowCount,
        matchedCount: gstr2bUploads.matchedCount,
        createdAt: gstr2bUploads.createdAt,
      })
      .from(gstr2bUploads)
      .where(eq(gstr2bUploads.companyId, user.companyId))
      .orderBy(desc(gstr2bUploads.createdAt))
      .limit(10)

    if (uploads.length > 0) {
      latestUploadId = uploads[0].id

      const reconData = await db
        .select({
          id: gstReconciliations.id,
          gstr2bRowJson: gstReconciliations.gstr2bRowJson,
          matchScore: gstReconciliations.matchScore,
          matchType: gstReconciliations.matchType,
          itcStatus: gstReconciliations.itcStatus,
          itcReason: gstReconciliations.itcReason,
          expenseVendor: expenses.vendor,
          expenseAmountPaise: expenses.amountPaise,
        })
        .from(gstReconciliations)
        .leftJoin(expenses, eq(gstReconciliations.expenseId, expenses.id))
        .where(and(
          eq(gstReconciliations.companyId, user.companyId),
          eq(gstReconciliations.gstr2bUploadId, uploads[0].id)
        ))
        .orderBy(desc(gstReconciliations.createdAt))
        .limit(500)

      reconciliations = reconData.map(r => {
        const json = r.gstr2bRowJson as Record<string, unknown>
        return {
          id: r.id,
          supplierGstin: String(json?.supplierGstin ?? ''),
          supplierName: String(json?.supplierName ?? ''),
          invoiceDate: String(json?.invoiceDate ?? ''),
          totalValue: Number(json?.totalValue ?? 0),
          taxableValue: Number(json?.taxableValue ?? 0),
          igst: Number(json?.igst ?? 0),
          cgst: Number(json?.cgst ?? 0),
          sgst: Number(json?.sgst ?? 0),
          matchScore: r.matchScore,
          matchType: r.matchType,
          itcStatus: r.itcStatus,
          itcReason: r.itcReason,
          vendor: r.expenseVendor ?? null,
          amountPaise: r.expenseAmountPaise ?? null,
        }
      })
    }
  } catch {
    // DB not ready
  }

  const stats = {
    eligible: reconciliations.filter(r => r.itcStatus === 'eligible').length,
    blocked: reconciliations.filter(r => r.itcStatus === 'blocked').length,
    pending: reconciliations.filter(r => r.itcStatus === 'pending').length,
    unmatched: reconciliations.filter(r => r.itcStatus === 'unmatched').length,
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">GST Reconciliation</h1>
          <p className="text-stone-500 mt-1 text-sm">
            {uploads.length > 0 ? `Last upload: ${uploads[0].period}` : 'No uploads yet'}
          </p>
        </div>
      </div>
      <GSTClient
        companyId={user.companyId}
        userId={user.id}
        uploads={uploads}
        reconciliations={reconciliations}
        stats={stats}
      />
    </div>
  )
}
