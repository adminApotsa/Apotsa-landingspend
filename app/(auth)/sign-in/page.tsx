'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DEMO_ACCOUNTS, encodeDemoSession, getDemoAccount, DEMO_SESSION_COOKIE } from '@/lib/demo-auth'

export default function SignInPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const demoAccount = getDemoAccount(email, password)
    if (demoAccount) {
      document.cookie = `${DEMO_SESSION_COOKIE}=${encodeDemoSession(demoAccount.session)}; path=/; SameSite=Lax`
      setLoading(false)
      router.push('/dashboard')
      router.refresh()
      return
    }

    const supabase = createClient()
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })

    setLoading(false)
    if (signInError) {
      setError(signInError.message)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-md border border-stone-200">
      {/* Left — form */}
      <div className="bg-white p-10 flex flex-col justify-center">
        <Link href="/" className="text-base font-semibold tracking-tight text-stone-900">
          APOTSA
        </Link>

        <div className="mt-10">
          <h2 className="text-2xl font-semibold text-stone-900">Welcome back</h2>
          <p className="text-stone-600 mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Work email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rahul@acme.com"
              className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-6 flex flex-col gap-3">
          <p className="text-sm text-stone-600">
            Don't have an account?{' '}
            <Link href="/sign-up" className="text-blue-600 hover:text-blue-700 font-medium">
              Sign up →
            </Link>
          </p>
          <Link href="/forgot-password" className="text-sm text-stone-500 hover:text-stone-700">
            Forgot password?
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">Demo accounts</p>
          <p className="mt-2 text-sm text-stone-600">Pick a preset to fill the form and jump into the product quickly.</p>
          <div className="mt-4 grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.label}
                type="button"
                onClick={() => {
                  setEmail(account.email)
                  setPassword(account.password)
                }}
                className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-3 py-2 text-left text-sm hover:border-stone-300 transition-colors"
              >
                <span className="font-medium text-stone-900">{account.label}</span>
                <span className="text-stone-500 text-xs">Fill demo login</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-stone-500">
            Email and password are placeholders for demo use. Connect real seeded users if you want one-click sign-in.
          </p>
        </div>
      </div>

      {/* Right — testimonial */}
      <div className="hidden md:flex bg-stone-900 text-white p-10 flex-col justify-center">
        <blockquote className="text-lg leading-relaxed text-stone-200">
          "We recovered ₹3.2 lakhs in missed ITC in the first month. The GSTR-2B reconciliation alone paid for the entire year."
        </blockquote>
        <div className="mt-8">
          <div className="font-semibold">Vikram Mehta</div>
          <div className="text-sm text-stone-400 mt-0.5">CFO, CloudCo Technologies</div>
        </div>
        <div className="mt-8 text-stone-600 text-sm font-bold tracking-widest">CLOUDCO</div>
      </div>
    </div>
  )
}
