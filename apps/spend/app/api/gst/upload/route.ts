import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { gstr2bUploads, gstReconciliations, expenses, users } from '@/lib/db/schema'
import { eq, and, gte, lte } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { parseGstr2b } from '@/lib/gst/parse-gstr2b'
import { matchInvoicesToExpenses } from '@/lib/gst/match'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // companyId / userId come from the authenticated session — never the request body.
  const [dbUser] = await db
    .select()
    .from(users)
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)
  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const companyId = dbUser.companyId
  const userId = dbUser.id

  const { json, period } = await request.json() as { json?: string; period?: string }

  if (!json || !period) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Parse GSTR-2B
  const parseResult = parseGstr2b(json)
  if (!parseResult.ok) {
    return NextResponse.json({ error: parseResult.error }, { status: 400 })
  }

  const uploadId = createId()

  // Store upload record
  await db.insert(gstr2bUploads).values({
    id: uploadId,
    companyId,
    period,
    fileUrl: `gstr2b/${uploadId}.json`,
    parsedData: null,
    parsedRowCount: parseResult.totalInvoices,
    matchedCount: 0,
    status: 'processing',
    uploadedById: userId,
    createdAt: new Date(),
  })

  // Parse period (MM-YYYY) to get date range
  const [mm, yyyy] = period.split('-')
  const month = parseInt(mm) - 1
  const year = parseInt(yyyy)
  const startDate = new Date(year, month, 1)
  const endDate = new Date(year, month + 1, 0)
  const startStr = startDate.toISOString().split('T')[0]
  const endStr = endDate.toISOString().split('T')[0]

  // Fetch company expenses for this period
  type ExpenseRow = Parameters<typeof matchInvoicesToExpenses>[1][number]
  let companyExpenses: ExpenseRow[] = []
  try {
    companyExpenses = await db
      .select()
      .from(expenses)
      .where(
        and(
          eq(expenses.companyId, companyId),
          gte(expenses.invoiceDate, startStr),
          lte(expenses.invoiceDate, endStr)
        )
      )
  } catch {
    companyExpenses = []
  }

  // Run matching
  const matches = matchInvoicesToExpenses(parseResult.invoices, companyExpenses)
  const matchedCount = matches.filter(m => m.expense !== null).length

  // Insert reconciliation rows (single batched insert — avoids the previous N+1)
  if (matches.length > 0) {
    await db.insert(gstReconciliations).values(
      matches.map(match => ({
        id: createId(),
        companyId,
        gstr2bUploadId: uploadId,
        expenseId: match.expense?.id ?? null,
        gstr2bRowJson: match.invoice,
        matchScore: match.matchScore,
        matchType: match.matchType,
        itcStatus: match.itcStatus,
        itcReason: match.itcReason,
        createdAt: new Date(),
      }))
    )
  }

  // Update upload status
  await db
    .update(gstr2bUploads)
    .set({ status: 'ready', matchedCount })
    .where(eq(gstr2bUploads.id, uploadId))

  return NextResponse.json({ ok: true, totalInvoices: parseResult.totalInvoices, matchedCount })
}
