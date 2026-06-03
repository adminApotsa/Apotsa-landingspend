import { requireUser } from '@/lib/auth'
import { db } from '@/lib/db'
import { reimbursements } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { PaymentForm } from './PaymentForm'

export default async function PaymentSettingsPage() {
  const user = await requireUser()

  let hasPendingReimbursements = false
  try {
    const [pending] = await db
      .select({ id: reimbursements.id })
      .from(reimbursements)
      .where(and(eq(reimbursements.userId, user.id), eq(reimbursements.status, 'queued')))
      .limit(1)
    hasPendingReimbursements = !!pending
  } catch {}

  const userWithPayment = user as {
    upiId?: string | null
    bankAccountNumber?: string | null
    bankIfsc?: string | null
    accountHolderName?: string | null
  }

  const hasPaymentDetails = !!(userWithPayment.upiId || userWithPayment.bankAccountNumber)
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Payment details</h2>
      <p className="text-stone-500 text-sm mb-6">Required to receive reimbursements via UPI or bank transfer</p>

      {!hasPaymentDetails && hasPendingReimbursements && (
        <div className="mb-6 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <span className="text-amber-600 mt-0.5">⚠</span>
          <p className="text-sm text-amber-800">
            You have pending reimbursements but no payment details on file. Add your UPI ID or bank account to receive payouts.
          </p>
        </div>
      )}

      <PaymentForm
        initialUpiId={userWithPayment.upiId ?? ''}
        initialBankAccountNumber={userWithPayment.bankAccountNumber ?? ''}
        initialBankIfsc={userWithPayment.bankIfsc ?? ''}
        initialAccountHolderName={userWithPayment.accountHolderName ?? ''}
      />
    </div>
  )
}
