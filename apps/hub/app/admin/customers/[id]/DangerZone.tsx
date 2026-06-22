'use client'

import { useActionState, useState } from 'react'
import { deactivateCompany, reactivateCompany, permanentlyDeleteCompany, type AdminActionState } from '../../actions'
import type { Company } from '@apotsa/db'

const initial: AdminActionState = { ok: false }

export function DangerZone({ company }: { company: Company }) {
  const isDeactivated = !!company.deactivatedAt

  const [toggleState, toggleAction, togglePending] = useActionState(
    isDeactivated ? reactivateCompany : deactivateCompany,
    initial,
  )

  // On success permanentlyDeleteCompany redirects server-side to /admin (it
  // never returns { ok: true }) — so deleteState here only ever surfaces an
  // error to display; there's no success case to branch on client-side.
  const [deleteState, deleteAction, deletePending] = useActionState(permanentlyDeleteCompany, initial)
  const [confirmText, setConfirmText] = useState('')
  const confirmed = confirmText === company.name

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50/40 p-5 space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-red-900">
          {isDeactivated ? 'Reactivate this company' : 'Deactivate this company'}
        </h3>
        <p className="text-xs text-red-700 mt-1">
          {isDeactivated
            ? 'Restores sign-in access for everyone at this company.'
            : 'Blocks sign-in for everyone at this company. Reversible — data is untouched.'}
        </p>
        <form action={toggleAction} className="mt-3">
          <input type="hidden" name="companyId" value={company.id} />
          <button
            type="submit"
            disabled={togglePending}
            className="h-9 px-4 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-100 disabled:opacity-60"
          >
            {togglePending ? 'Working…' : isDeactivated ? 'Reactivate company' : 'Deactivate company'}
          </button>
        </form>
        {toggleState.error && <p className="mt-2 text-xs text-red-600">{toggleState.error}</p>}
      </div>

      <div className="pt-4 border-t border-red-200">
        <h3 className="text-sm font-semibold text-red-900">Permanently delete this company</h3>
        <p className="text-xs text-red-700 mt-1">
          Irreversible. Deletes every record for this company — expenses, payroll, leave,
          attendance, documents, everything — and removes all of its users' sign-in accounts.
        </p>
        <form action={deleteAction} className="mt-3 space-y-2">
          <input type="hidden" name="companyId" value={company.id} />
          <label className="block text-xs font-medium text-red-800">
            Type <span className="font-mono">{company.name}</span> to confirm
          </label>
          <input
            name="confirmName"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="w-full h-9 px-3 border border-red-300 rounded-lg text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          <button
            type="submit"
            disabled={!confirmed || deletePending}
            className="h-9 px-4 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {deletePending ? 'Deleting…' : 'Permanently delete'}
          </button>
        </form>
        {deleteState.error && <p className="mt-2 text-xs text-red-600">{deleteState.error}</p>}
      </div>
    </div>
  )
}
