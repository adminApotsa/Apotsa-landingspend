'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { reviewRegularization } from '@/app/actions/attendance'
import { reviewLeave } from '@/app/actions/leave'

interface ReviewItem {
  id: string
  kind: 'attendance' | 'leave'
  userName: string
  summary: string
  createdAt: Date
}

interface MyItem {
  id: string
  kind: 'attendance' | 'leave'
  summary: string
  createdAt: Date
}

export function ApprovalsClient({
  pendingForReview, myPending, canManage,
}: {
  pendingForReview: ReviewItem[]
  myPending: MyItem[]
  canManage: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleReview(item: ReviewItem, action: 'approved' | 'rejected') {
    setError(null)
    setBusyId(item.id)
    startTransition(async () => {
      try {
        if (item.kind === 'attendance') await reviewRegularization(item.id, action)
        else await reviewLeave(item.id, action)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to review')
      } finally {
        setBusyId(null)
      }
    })
  }

  return (
    <div className="space-y-6">
      {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      {canManage && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Pending your review ({pendingForReview.length})</h2>
          </div>
          <div className="divide-y divide-stone-50">
            {pendingForReview.map((item) => (
              <div key={`${item.kind}-${item.id}`} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{item.userName}</p>
                  <p className="text-xs text-stone-500">{item.summary}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReview(item, 'approved')}
                    disabled={isPending && busyId === item.id}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReview(item, 'rejected')}
                    disabled={isPending && busyId === item.id}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
            {pendingForReview.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">Nothing pending review.</p>}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900">Your pending requests ({myPending.length})</h2>
        </div>
        <div className="divide-y divide-stone-50">
          {myPending.map((item) => (
            <div key={`${item.kind}-${item.id}`} className="px-6 py-3">
              <p className="text-sm text-stone-900">{item.summary}</p>
              <p className="text-xs text-stone-400 capitalize">{item.kind} · awaiting review</p>
            </div>
          ))}
          {myPending.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">Nothing pending.</p>}
        </div>
      </div>
    </div>
  )
}
