'use client'

import { useActionState } from 'react'
import { addPlatformStaff, removePlatformStaff } from '../platform-actions'
import type { AdminActionState } from '../actions'

const initial: AdminActionState = { ok: false }

function AddForm() {
  const [state, formAction, pending] = useActionState(addPlatformStaff, initial)
  return (
    <form action={formAction} className="flex gap-3 items-end flex-wrap">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Name (optional)</label>
        <input name="name" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
        <input name="email" type="email" required className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? 'Adding…' : 'Add staff'}
      </button>
      {state.error && <p className="text-sm text-red-600 w-full">{state.error}</p>}
    </form>
  )
}

function RemoveButton({ staffId }: { staffId: string }) {
  const [state, formAction, pending] = useActionState(removePlatformStaff, initial)
  return (
    <form action={formAction}>
      <input type="hidden" name="staffId" value={staffId} />
      <button
        type="submit"
        disabled={pending}
        className="h-8 px-3 rounded-lg border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50 disabled:opacity-60"
      >
        {pending ? '…' : 'Remove'}
      </button>
      {state.error && <p className="text-xs text-red-600">{state.error}</p>}
    </form>
  )
}

export const StaffForm = { AddForm, RemoveButton }
