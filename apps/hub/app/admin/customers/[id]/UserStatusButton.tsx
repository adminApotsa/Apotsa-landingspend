'use client'

import { useActionState } from 'react'
import { deactivateUser, reactivateUser, type AdminActionState } from '../../actions'
import type { User } from '@apotsa/db'

const initial: AdminActionState = { ok: false }

export function UserStatusButton({ user }: { user: User }) {
  const isDeactivated = !!user.deletedAt
  const [state, formAction, pending] = useActionState(isDeactivated ? reactivateUser : deactivateUser, initial)

  return (
    <div className="text-right">
      <form action={formAction}>
        <input type="hidden" name="userId" value={user.id} />
        <button
          type="submit"
          disabled={pending}
          className={`h-8 px-3 rounded-lg text-xs font-medium disabled:opacity-60 ${
            isDeactivated
              ? 'border border-stone-200 text-stone-700 hover:bg-stone-100'
              : 'border border-red-200 text-red-700 hover:bg-red-50'
          }`}
        >
          {pending ? 'Working…' : isDeactivated ? 'Reactivate' : 'Deactivate'}
        </button>
      </form>
      {state.error && <p className="mt-1 text-xs text-red-600">{state.error}</p>}
    </div>
  )
}
