'use client'

import { useActionState } from 'react'
import { changePassword, type ChangePwState } from './actions'

const initial: ChangePwState = {}

const inputCls =
  'w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export default function ChangePasswordPage() {
  const [state, formAction, pending] = useActionState(changePassword, initial)

  return (
    <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-10 shadow-md">
      <h1 className="text-2xl font-semibold text-stone-900">Set a new password</h1>
      <p className="text-stone-600 mt-1 text-sm">
        Your account was set up with a temporary password. Choose a new one to continue.
      </p>

      <form action={formAction} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">New password</label>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="Min. 8 characters"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Confirm password</label>
          <input
            name="confirm"
            type="password"
            required
            minLength={8}
            placeholder="Re-enter password"
            className={inputCls}
          />
        </div>

        {state.error && <p className="text-sm text-red-600">{state.error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending ? 'Saving…' : 'Set password & continue'}
        </button>
      </form>
    </div>
  )
}
