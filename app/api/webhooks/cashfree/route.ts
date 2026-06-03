import { NextResponse } from 'next/server'
import { verifyCashfreeWebhook } from '@/lib/cashfree'
import { db } from '@/lib/db'
import { reimbursements } from '@/lib/db/schema'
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
    type?: string;
    data?: {
      transfer?: {
        transferId?: string;
        referenceId?: string;
        status?: string;
        utr?: string;
        failureReason?: string;
      }
    }
  }

  const eventType = payload.type
  const transfer = payload.data?.transfer
  const transferId = transfer?.transferId ?? transfer?.referenceId

  if (!transferId) {
    return NextResponse.json({ ok: true }) // Unknown event, acknowledge
  }

  const [reimbursement] = await db
    .select()
    .from(reimbursements)
    .where(eq(reimbursements.cashfreeTransferId, transferId))
    .limit(1)

  if (!reimbursement) {
    return NextResponse.json({ ok: true })
  }

  if (eventType === 'TRANSFER_SUCCESS') {
    if (reimbursement.status === 'paid') return NextResponse.json({ ok: true }) // idempotent replay
    await db
      .update(reimbursements)
      .set({ status: 'paid', updatedAt: new Date() })
      .where(eq(reimbursements.id, reimbursement.id))

    await notify({
      userId: reimbursement.userId,
      type: 'reimbursement_paid',
      title: 'Reimbursement paid',
      body: `₹${(reimbursement.amountPaise / 100).toLocaleString('en-IN')} has been credited to your account.`,
      link: `/reimbursements`,
    })
  } else if (eventType === 'TRANSFER_FAILED' || eventType === 'TRANSFER_REVERSED') {
    if (reimbursement.status === 'failed') return NextResponse.json({ ok: true }) // idempotent replay
    await db
      .update(reimbursements)
      .set({
        status: 'failed',
        failureReason: transfer?.failureReason ?? 'Transfer failed',
        updatedAt: new Date(),
      })
      .where(eq(reimbursements.id, reimbursement.id))

    await notify({
      userId: reimbursement.userId,
      type: 'reimbursement_failed',
      title: 'Reimbursement failed',
      body: `Transfer of ₹${(reimbursement.amountPaise / 100).toLocaleString('en-IN')} failed. Finance team has been notified.`,
      link: `/reimbursements`,
    })
  }

  return NextResponse.json({ ok: true })
}
