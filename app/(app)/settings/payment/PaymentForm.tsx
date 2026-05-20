'use client'

import { useState, useTransition } from 'react'
import { savePaymentDetails } from '@/app/actions/settings'
import { Loader2, CheckCircle } from 'lucide-react'

interface Props {
  initialUpiId: string
  initialBankAccountNumber: string
  initialBankIfsc: string
  initialAccountHolderName: string
}

export function PaymentForm({ initialUpiId, initialBankAccountNumber, initialBankIfsc, initialAccountHolderName }: Props) {
  const [method, setMethod] = useState<'upi' | 'bank'>(initialBankAccountNumber ? 'bank' : 'upi')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await savePaymentDetails(formData)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-sm">
      {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMethod('upi')}
          className={`flex-1 h-10 rounded-lg text-sm font-medium border transition-colors ${method === 'upi' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'}`}
        >
          UPI
        </button>
        <button
          type="button"
          onClick={() => setMethod('bank')}
          className={`flex-1 h-10 rounded-lg text-sm font-medium border transition-colors ${method === 'bank' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'}`}
        >
          Bank account
        </button>
      </div>

      {method === 'upi' ? (
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">UPI ID</label>
          <input
            name="upiId"
            defaultValue={initialUpiId}
            placeholder="yourname@upi"
            className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-stone-400 mt-1">Reimbursements hit your account in under 10 seconds</p>
        </div>
      ) : (
        <>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Account number</label>
            <input
              name="bankAccountNumber"
              defaultValue={initialBankAccountNumber}
              className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">IFSC code</label>
            <input
              name="bankIfsc"
              defaultValue={initialBankIfsc}
              placeholder="HDFC0001234"
              className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Account holder name</label>
            <input
              name="accountHolderName"
              defaultValue={initialAccountHolderName}
              className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <CheckCircle className="h-4 w-4" /> : null}
        {saved ? 'Saved!' : 'Save details'}
      </button>
    </form>
  )
}
