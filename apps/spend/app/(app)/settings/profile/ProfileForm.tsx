'use client'

import { useState, useTransition } from 'react'
import { saveProfile } from '@/app/actions/settings'
import { Loader2, CheckCircle } from 'lucide-react'

export function ProfileForm({ user }: { user: { name: string; email: string } }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const form = e.currentTarget
    const formData = new FormData(form)
    startTransition(async () => {
      try {
        await saveProfile(formData)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Save failed')
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
      {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Full name</label>
        <input
          name="name"
          defaultValue={user.name}
          required
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
        <input
          value={user.email}
          disabled
          className="w-full h-10 px-3 border border-stone-100 rounded-lg text-sm text-stone-400 bg-stone-50 cursor-not-allowed"
        />
        <p className="text-xs text-stone-400 mt-1">Email cannot be changed</p>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <CheckCircle className="h-4 w-4" /> : null}
        {saved ? 'Saved!' : 'Save changes'}
      </button>
    </form>
  )
}
