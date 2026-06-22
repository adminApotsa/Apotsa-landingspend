'use client'

import { useActionState } from 'react'
import { updateCompany, type AdminActionState } from '../../actions'
import type { Company } from '@apotsa/db'

const initial: AdminActionState = { ok: false }

const inputCls =
  'w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export function EditCompanyForm({ company }: { company: Company }) {
  const [state, formAction, pending] = useActionState(updateCompany, initial)

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="companyId" value={company.id} />
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
        <input name="companyName" required defaultValue={company.name} className={inputCls} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">GSTIN</label>
          <input name="gstin" defaultValue={company.gstin ?? ''} className={inputCls} />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">PAN</label>
          <input name="pan" defaultValue={company.pan ?? ''} className={inputCls} />
        </div>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-700">Saved.</p>}
      <button
        type="submit"
        disabled={pending}
        className="h-9 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  )
}
