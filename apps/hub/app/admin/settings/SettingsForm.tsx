'use client'

import { useActionState } from 'react'
import { savePlatformSettings } from '../platform-actions'
import { COUNTRIES, TIMEZONES, CURRENCIES } from '../constants'
import type { AdminActionState } from '../actions'

const initial: AdminActionState = { ok: false }

export function SettingsForm({
  settings,
}: {
  settings: { defaultCountry: string; defaultTimezone: string; defaultCurrency: string }
}) {
  const [state, formAction, pending] = useActionState(savePlatformSettings, initial)

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Default country</label>
        <select name="defaultCountry" defaultValue={settings.defaultCountry} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm">
          {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Default timezone</label>
        <select name="defaultTimezone" defaultValue={settings.defaultTimezone} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm">
          {TIMEZONES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Default currency</label>
        <select name="defaultCurrency" defaultValue={settings.defaultCurrency} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm">
          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.ok && <p className="text-sm text-green-700">Saved.</p>}
      <button
        type="submit"
        disabled={pending}
        className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? 'Saving…' : 'Save settings'}
      </button>
    </form>
  )
}
