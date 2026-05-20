'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'

interface Props {
  token: string
  email: string
  companyName: string
  companyId: string
  role: string
  departmentId: string | null
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  finance_manager: 'Finance Manager',
  department_head: 'Department Manager',
  employee: 'Employee',
}

export function InviteAcceptForm({ token, email, companyName, role }: Props) {
  const router = useRouter()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/invite/accept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          name: name.trim(),
          password,
        }),
      })

      const result = await response.json()

      if (!response.ok || result.error) {
        setError(result.error || 'Something went wrong')
        setLoading(false)
        return
      }

      // Server created the account and signed us in — just navigate
      router.push('/dashboard')
      router.refresh()
    } catch (err) {
      setError('Something went wrong. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}

      <div className="text-sm text-stone-600 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3">
        You&apos;re joining <span className="font-medium text-stone-900">{companyName}</span> as{' '}
        <span className="font-medium text-stone-900">{ROLE_LABELS[role] ?? role}</span>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
        <input
          value={email}
          disabled
          className="w-full h-10 px-3 border border-stone-100 rounded-lg text-sm text-stone-400 bg-stone-50 cursor-not-allowed"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Full name</label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          required
          placeholder="Your name"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Set password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          minLength={8}
          placeholder="At least 8 characters"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Confirm password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          required
          minLength={8}
          placeholder="Repeat your password"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <button
        type="submit"
        disabled={!name.trim() || !password || !confirmPassword || password !== confirmPassword || loading}
        className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Join {companyName}
      </button>
    </form>
  )
}
