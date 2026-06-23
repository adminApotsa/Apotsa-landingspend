'use client'

import { useActionState } from 'react'
import { updateCompany, type AdminActionState } from '../../actions'
import { INDUSTRIES, COUNTRIES, TIMEZONES, CURRENCIES } from '../../constants'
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
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Industry</label>
          <select name="industry" defaultValue={company.industry ?? 'technology'} className={inputCls}>
            {INDUSTRIES.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Company size</label>
          <input name="companySize" type="number" min={1} defaultValue={company.companySize ?? ''} className={inputCls} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Country</label>
          <select name="country" defaultValue={company.country ?? 'India'} className={inputCls}>
            {COUNTRIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Timezone</label>
          <select name="timezone" defaultValue={company.timezone ?? 'Asia/Kolkata'} className={inputCls}>
            {TIMEZONES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Currency</label>
          <select name="currency" defaultValue={company.currency ?? 'INR'} className={inputCls}>
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Slug</label>
        <input name="slug" defaultValue={company.slug ?? ''} pattern="[a-z0-9-]+" className={inputCls} />
      </div>
      <fieldset>
        <legend className="block text-sm font-medium text-stone-700 mb-2">Status</legend>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="radio" name="status" value="trial" defaultChecked={company.status === 'trial'} className="rounded border-stone-300" />
            Trial
          </label>
          <label className="flex items-center gap-2 text-sm text-stone-700">
            <input type="radio" name="status" value="active" defaultChecked={company.status !== 'trial'} className="rounded border-stone-300" />
            Active
          </label>
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Plan employee limit (blank = custom)</label>
          <input name="planTier" type="hidden" value="custom" />
          <input
            name="customEmployeeLimit"
            type="number"
            min={1}
            defaultValue={company.planEmployeeLimit ?? ''}
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">MRR</label>
          <input name="mrr" type="number" min={0} defaultValue={company.mrr ?? ''} className={inputCls} />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Renewal date</label>
        <input
          name="renewalDate"
          type="date"
          defaultValue={company.renewalDate ? String(company.renewalDate).slice(0, 10) : ''}
          className={inputCls}
        />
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
