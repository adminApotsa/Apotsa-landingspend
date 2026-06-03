'use client'

import { useActionState } from 'react'
import { resetPassword, type AdminActionState } from '../../actions'
import { CredentialReveal } from '../../CredentialReveal'

const initial: AdminActionState = { ok: false }

export function ResetPasswordButton({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(resetPassword, initial)

  return (
    <div className="text-right">
      <form action={formAction}>
        <input type="hidden" name="userId" value={userId} />
        <button
          type="submit"
          disabled={pending}
          className="h-8 px-3 rounded-lg text-xs font-medium border border-stone-200 text-stone-700 hover:bg-stone-100 disabled:opacity-60"
        >
          {pending ? 'Resetting…' : 'Reset password'}
        </button>
      </form>
      {state.ok && state.tempPassword && state.email && (
        <div className="mt-3 text-left">
          <CredentialReveal email={state.email} tempPassword={state.tempPassword} />
        </div>
      )}
      {state.error && <p className="mt-2 text-xs text-red-600">{state.error}</p>}
    </div>
  )
}
