'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@apotsa/auth/client'

export function SignOutButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function signOut() {
    setLoading(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/sign-in')
    router.refresh()
  }

  return (
    <button
      onClick={signOut}
      disabled={loading}
      className="text-sm text-stone-500 hover:text-stone-900 transition-colors disabled:opacity-60"
    >
      {loading ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
