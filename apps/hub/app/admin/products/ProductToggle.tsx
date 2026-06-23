'use client'

import { useActionState } from 'react'
import { toggleProductStatus } from '../platform-actions'
import type { AdminActionState } from '../actions'

const initial: AdminActionState = { ok: false }

export function ProductToggle({ slug, status }: { slug: string; status: string }) {
  const [state, formAction, pending] = useActionState(toggleProductStatus, initial)
  const available = status === 'available'

  return (
    <form action={formAction}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="next" value={available ? 'coming_soon' : 'available'} />
      <button
        type="submit"
        disabled={pending}
        className={`h-8 px-3 rounded-lg text-xs font-medium ${
          available
            ? 'border border-stone-200 text-stone-700 hover:bg-stone-100'
            : 'bg-blue-600 text-white hover:bg-blue-700'
        }`}
      >
        {pending ? '…' : available ? 'Mark coming soon' : 'Mark available'}
      </button>
      {state.error && <p className="text-xs text-red-600 mt-1">{state.error}</p>}
    </form>
  )
}
