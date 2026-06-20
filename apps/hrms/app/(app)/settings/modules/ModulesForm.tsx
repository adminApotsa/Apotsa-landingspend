'use client'

import { useState, useTransition } from 'react'
import { Loader2, CheckCircle } from 'lucide-react'
import { updateModuleConfig } from '@/app/actions/settings'
import type { ModuleConfig } from '@/lib/module-config'

export function ModulesForm({ config }: { config: ModuleConfig }) {
  const [helpdeskEnabled, setHelpdeskEnabled] = useState(config.helpdeskEnabled)
  const [recruitmentEnabled, setRecruitmentEnabled] = useState(config.recruitmentEnabled)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function save(next: { helpdeskEnabled: boolean; recruitmentEnabled: boolean }) {
    setError(null)
    setSaved(false)
    startTransition(async () => {
      try {
        await updateModuleConfig(next)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed')
      }
    })
  }

  return (
    <div className="space-y-4 max-w-sm">
      {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

      <label className="flex items-center justify-between gap-3 py-2 border-b border-stone-100">
        <div>
          <p className="text-sm font-medium text-stone-900">Helpdesk</p>
          <p className="text-xs text-stone-500">IT/HR/facilities tickets, visible to every employee</p>
        </div>
        <input
          type="checkbox"
          checked={helpdeskEnabled}
          disabled={isPending}
          onChange={(e) => {
            setHelpdeskEnabled(e.target.checked)
            save({ helpdeskEnabled: e.target.checked, recruitmentEnabled })
          }}
          className="h-5 w-5 accent-blue-600"
        />
      </label>

      <label className="flex items-center justify-between gap-3 py-2 border-b border-stone-100">
        <div>
          <p className="text-sm font-medium text-stone-900">Recruitment</p>
          <p className="text-xs text-stone-500">Job postings and a candidate pipeline, HR-only</p>
        </div>
        <input
          type="checkbox"
          checked={recruitmentEnabled}
          disabled={isPending}
          onChange={(e) => {
            setRecruitmentEnabled(e.target.checked)
            save({ helpdeskEnabled, recruitmentEnabled: e.target.checked })
          }}
          className="h-5 w-5 accent-blue-600"
        />
      </label>

      <div className="h-5 flex items-center gap-2 text-sm text-stone-500">
        {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
        {saved && !isPending && (
          <span className="text-green-700 flex items-center gap-1"><CheckCircle className="h-4 w-4" /> Saved</span>
        )}
      </div>
    </div>
  )
}
