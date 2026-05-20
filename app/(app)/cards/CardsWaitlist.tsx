'use client'

import { useState, useTransition } from 'react'
import { CheckCircle, Loader2 } from 'lucide-react'

export function CardsWaitlist({ companyId, email, alreadyJoined }: {
  companyId: string; email: string; alreadyJoined: boolean;
}) {
  const [joined, setJoined] = useState(alreadyJoined)
  const [isPending, startTransition] = useTransition()

  function handleJoin() {
    startTransition(async () => {
      try {
        await fetch('/api/cards/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ companyId, email }),
        })
        setJoined(true)
      } catch {
        // Silently fail
      }
    })
  }

  if (joined) {
    return (
      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
        <CheckCircle className="h-5 w-5 text-green-600 shrink-0" />
        <div>
          <p className="text-sm font-medium text-green-800">You&apos;re on the list!</p>
          <p className="text-xs text-green-700 mt-0.5">We&apos;ll email {email} when cards launch.</p>
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={handleJoin}
      disabled={isPending}
      className="w-full h-10 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 disabled:opacity-50 flex items-center justify-center gap-2 transition-colors"
    >
      {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      Join waitlist
    </button>
  )
}
