'use client'

import { useState, useTransition } from 'react'
import { Loader2, CheckCircle } from 'lucide-react'
import { updateOwnProfile } from '@/app/actions/settings'

interface Profile { personalEmail: string; personalPhone: string; emergencyContactName: string; emergencyContactPhone: string }

export function ProfileForm({ name, email, profile }: { name: string; email: string; profile: Profile }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSaved(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await updateOwnProfile({
          personalEmail: String(formData.get('personalEmail') || ''),
          personalPhone: String(formData.get('personalPhone') || ''),
          emergencyContactName: String(formData.get('emergencyContactName') || ''),
          emergencyContactPhone: String(formData.get('emergencyContactPhone') || ''),
        })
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
        <input value={name} disabled className="w-full h-10 px-3 border border-stone-100 rounded-lg text-sm text-stone-400 bg-stone-50 cursor-not-allowed" />
        <p className="text-xs text-stone-400 mt-1">Contact HR to change your name</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Work email</label>
        <input value={email} disabled className="w-full h-10 px-3 border border-stone-100 rounded-lg text-sm text-stone-400 bg-stone-50 cursor-not-allowed" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Personal email</label>
        <input name="personalEmail" type="email" defaultValue={profile.personalEmail} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Personal phone</label>
        <input name="personalPhone" defaultValue={profile.personalPhone} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Emergency contact name</label>
        <input name="emergencyContactName" defaultValue={profile.emergencyContactName} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Emergency contact phone</label>
        <input name="emergencyContactPhone" defaultValue={profile.emergencyContactPhone} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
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
