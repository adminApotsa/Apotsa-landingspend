'use client'

import Link from 'next/link'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const demoAccounts = [
  { label: 'Finance lead', email: 'demo.finance@apotsa.com' },
  { label: 'Ops manager', email: 'demo.ops@apotsa.com' },
  { label: 'Admin', email: 'demo.admin@apotsa.com' },
]

export default function SignUpPage() {
  const [name, setName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { name, company_name: companyName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    setLoading(false)
    if (signUpError) {
      setError(signUpError.message)
    } else {
      setDone(true)
    }
  }

  return (
    <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden shadow-md border border-stone-200">
      {/* Left — form */}
      <div className="bg-white p-10 flex flex-col justify-center">
        <Link href="/" className="text-base font-semibold tracking-tight text-stone-900">
          APOTSA
        </Link>

        {done ? (
          <div className="mt-10">
            <h2 className="text-2xl font-semibold text-stone-900">Check your email</h2>
            <p className="text-stone-600 mt-3 leading-relaxed">
              We sent a verification link to <strong>{email}</strong>. Click the link to activate your account.
            </p>
            <p className="text-sm text-stone-500 mt-6">
              Didn't receive it?{' '}
              <button
                onClick={() => setDone(false)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Try again
              </button>
            </p>
          </div>
        ) : (
          <>
            <div className="mt-10">
              <h2 className="text-2xl font-semibold text-stone-900">Create your account</h2>
              <p className="text-stone-600 mt-1">Start managing spend in 5 minutes</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Your name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rahul Sharma"
                  className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Acme Pvt Ltd"
                  className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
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
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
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
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-sm text-stone-600">
              Already have an account?{' '}
              <Link href="/sign-in" className="text-blue-600 hover:text-blue-700 font-medium">
                Sign in →
              </Link>
            </p>

            <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">Demo accounts</p>
              <p className="mt-2 text-sm text-stone-600">If you just want to explore, use one of these demo logins on the sign-in page.</p>
              <div className="mt-4 space-y-2">
                {demoAccounts.map((account) => (
                  <div key={account.label} className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm">
                    <div className="font-medium text-stone-900">{account.label}</div>
                    <div className="text-stone-500">{account.email}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Right — testimonial */}
      <div className="hidden md:flex bg-stone-900 text-white p-10 flex-col justify-center">
        <blockquote className="text-lg leading-relaxed text-stone-200">
          "APOTSA saved us 3 days of finance work every month. Our GST reconciliation went from a nightmare to a 10-minute task."
        </blockquote>
        <div className="mt-8">
          <div className="font-semibold">Priya Nair</div>
          <div className="text-sm text-stone-400 mt-0.5">Finance Head, TechCo India</div>
        </div>
        <div className="mt-8 text-stone-600 text-sm font-bold tracking-widest">TECHCO</div>
      </div>
    </div>
  )
}
