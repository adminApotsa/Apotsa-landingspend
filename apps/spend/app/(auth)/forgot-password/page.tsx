'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const supabase = createClient()
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/sign-in`,
      })

      if (resetError) {
        setError(resetError.message)
      } else {
        setSent(true)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full max-w-2xl rounded-2xl overflow-hidden shadow-md border border-stone-200 bg-white">
      <div className="p-10">
        <Link href="/sign-in" className="text-base font-semibold tracking-tight text-stone-900">
          APOTSA
        </Link>

        <div className="mt-10">
          <h1 className="text-3xl font-semibold text-stone-900">Reset your password</h1>
          <p className="text-stone-600 mt-2 leading-relaxed">
            Enter your work email and we&apos;ll send you a link to set a new password.
          </p>
        </div>

        {sent ? (
          <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-800 leading-7">
            If an account exists for <strong>{email}</strong>, we sent a password reset link. Check your inbox and spam folder.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Work email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@company.com"
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending link…' : 'Send reset link'}
            </button>
          </form>
        )}

        <p className="mt-6 text-sm text-stone-600">
          Remembered it?{' '}
          <Link href="/sign-in" className="text-blue-600 hover:text-blue-700 font-medium">
            Back to sign in →
          </Link>
        </p>
      </div>
    </div>
  )
}