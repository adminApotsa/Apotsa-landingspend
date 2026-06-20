'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { reviewRegularization } from '@/app/actions/attendance'
import { reviewLeave } from '@/app/actions/leave'
import { submitReview, acknowledgeReview } from '@/app/actions/hr-ops'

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

interface ReviewToSubmit { id: string; employeeName: string; cycleName: string }
interface ReviewToAcknowledge { id: string; cycleName: string; rating: number | null; strengths: string | null; improvements: string | null }

export function ApprovalsClient({
  pendingForReview, myPending, canManage, reviewsToSubmit, reviewsToAcknowledge,
}: {
  pendingForReview: ReviewItem[]
  myPending: MyItem[]
  canManage: boolean
  reviewsToSubmit: ReviewToSubmit[]
  reviewsToAcknowledge: ReviewToAcknowledge[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submittingId, setSubmittingId] = useState<string | null>(null)

  function run(action: () => Promise<unknown>) {
    setError(null)
    startTransition(async () => {
      try {
        await action()
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Action failed')
      }
    })
  }

  function handleSubmitReview(formData: FormData, id: string) {
    setError(null)
    startTransition(async () => {
      try {
        await submitReview(id, {
          rating: Number(formData.get('rating')),
          strengths: String(formData.get('strengths') ?? ''),
          improvements: String(formData.get('improvements') ?? ''),
        })
        setSubmittingId(null)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit review')
      }
    })
  }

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

      {reviewsToSubmit.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Performance reviews to submit ({reviewsToSubmit.length})</h2>
          </div>
          <div className="divide-y divide-stone-50">
            {reviewsToSubmit.map((r) => (
              <div key={r.id} className="px-6 py-3">
                <p className="text-sm font-medium text-stone-900 mb-2">{r.employeeName} · {r.cycleName}</p>
                {submittingId === r.id ? (
                  <form action={(fd) => handleSubmitReview(fd, r.id)} className="space-y-2">
                    <select name="rating" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                      <option value="">Rating (1-5)</option>
                      {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                    <textarea name="strengths" placeholder="Strengths" className="w-full h-16 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
                    <textarea name="improvements" placeholder="Areas to improve" className="w-full h-16 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
                    <div className="flex gap-2">
                      <button type="submit" disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">Submit</button>
                      <button type="button" onClick={() => setSubmittingId(null)} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200">Cancel</button>
                    </div>
                  </form>
                ) : (
                  <button onClick={() => setSubmittingId(r.id)} className="h-8 px-3 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100">Write review</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {reviewsToAcknowledge.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Performance reviews to acknowledge ({reviewsToAcknowledge.length})</h2>
          </div>
          <div className="divide-y divide-stone-50">
            {reviewsToAcknowledge.map((r) => (
              <div key={r.id} className="px-6 py-3">
                <p className="text-sm font-medium text-stone-900">{r.cycleName} · Rating: {r.rating ?? '—'}</p>
                {r.strengths && <p className="text-xs text-stone-500 mt-1">Strengths: {r.strengths}</p>}
                {r.improvements && <p className="text-xs text-stone-500">To improve: {r.improvements}</p>}
                <button
                  onClick={() => run(() => acknowledgeReview(r.id))}
                  disabled={isPending}
                  className="mt-2 h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50"
                >
                  Acknowledge
                </button>
              </div>
            ))}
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
