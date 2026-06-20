import { NextResponse } from 'next/server'
import { verifyCashfreeWebhook } from '@/lib/cashfree'
import { db, payslips } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { notify } from '@/lib/notifications'

export async function POST(request: Request) {
  const rawBody = await request.text()
  const signature = request.headers.get('x-webhook-signature') ?? ''
  const timestamp = request.headers.get('x-webhook-timestamp') ?? ''

  try {
    if (!verifyCashfreeWebhook(rawBody, signature, timestamp)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }
  } catch {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  const payload = JSON.parse(rawBody) as {
    type?: string
    data?: {
      transfer?: {
        transferId?: string
        referenceId?: string
        status?: string
        utr?: string
        failureReason?: string
      }
    }
  }

  const eventType = payload.type
  const transfer = payload.data?.transfer
  const transferId = transfer?.transferId ?? transfer?.referenceId

  if (!transferId) {
    return NextResponse.json({ ok: true }) // Unknown event, acknowledge
  }

  const [payslip] = await db.select().from(payslips).where(eq(payslips.cashfreeTransferId, transferId)).limit(1)
  if (!payslip) {
    return NextResponse.json({ ok: true })
  }

  if (eventType === 'TRANSFER_SUCCESS') {
    if (payslip.disbursementStatus === 'paid') return NextResponse.json({ ok: true }) // idempotent replay
    await db
      .update(payslips)
      .set({ disbursementStatus: 'paid', disbursedAt: new Date(), updatedAt: new Date() })
      .where(eq(payslips.id, payslip.id))

    await notify({
      userId: payslip.userId,
      type: 'payroll.disbursement',
      title: 'Salary paid',
      body: `₹${(payslip.netPayPaise / 100).toLocaleString('en-IN')} has been credited to your account.`,
      link: '/payroll',
    })
  } else if (eventType === 'TRANSFER_FAILED' || eventType === 'TRANSFER_REVERSED') {
    if (payslip.disbursementStatus === 'failed') return NextResponse.json({ ok: true }) // idempotent replay
    await db
      .update(payslips)
      .set({
        disbursementStatus: 'failed',
        disbursementFailureReason: transfer?.failureReason ?? 'Transfer failed',
        updatedAt: new Date(),
      })
      .where(eq(payslips.id, payslip.id))

    await notify({
      userId: payslip.userId,
      type: 'payroll.disbursement',
      title: 'Salary payment failed',
      body: `Transfer of ₹${(payslip.netPayPaise / 100).toLocaleString('en-IN')} failed. HR has been notified.`,
      link: '/payroll',
    })
  }

  return NextResponse.json({ ok: true })
}
