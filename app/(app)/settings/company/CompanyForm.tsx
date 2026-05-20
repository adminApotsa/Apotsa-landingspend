'use client'

import { useState, useTransition } from 'react'
import { saveCompany } from '@/app/actions/settings'
import { Loader2, CheckCircle } from 'lucide-react'

export function CompanyForm({ company }: { company: { name: string; gstin: string; pan: string } }) {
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
        await saveCompany(formData)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
      {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
        <input
          name="name"
          defaultValue={company.name}
          required
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">GSTIN</label>
        <input
          name="gstin"
          defaultValue={company.gstin}
          placeholder="22AAAAA0000A1Z5"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="text-xs text-stone-400 mt-1">Required for GST reconciliation</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">PAN</label>
        <input
          name="pan"
          defaultValue={company.pan}
          placeholder="AAAAA0000A"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <CheckCircle className="h-4 w-4" /> : null}
        {saved ? 'Saved!' : 'Save changes'}
      </button>
    </form>
  )
}
