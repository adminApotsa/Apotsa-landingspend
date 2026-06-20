'use client'

import { useActionState } from 'react'
import { addUser, type AdminActionState } from '../../actions'
import { CredentialReveal } from '../../CredentialReveal'

const initial: AdminActionState = { ok: false }

const inputCls =
  'w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent'

export function AddUserForm({ companyId }: { companyId: string }) {
  const [state, formAction, pending] = useActionState(addUser, initial)

  return (
    <>
      {state.ok && state.tempPassword && state.email && (
        <div className="mb-4">
          <CredentialReveal email={state.email} tempPassword={state.tempPassword} />
        </div>
      )}
      <form action={formAction} className="space-y-3">
        <input type="hidden" name="companyId" value={companyId} />
        <div className="grid grid-cols-2 gap-3">
          <input name="name" required placeholder="Name" className={inputCls} />
          <input name="email" type="email" required placeholder="Email" className={inputCls} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <select name="role" defaultValue="employee" className={inputCls}>
            <option value="admin">Admin</option>
            <option value="finance_manager">Finance manager</option>
            <option value="department_head">Department head</option>
            <option value="hr_admin">HR admin</option>
            <option value="employee">Employee</option>
          </select>
          <input name="password" minLength={8} placeholder="Temp password (optional)" className={inputCls} />
        </div>
        {state.error && <p className="text-sm text-red-600">{state.error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
        >
          {pending ? 'Adding…' : 'Add user'}
        </button>
      </form>
    </>
  )
}
