'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogIn, LogOut, Clock } from 'lucide-react'
import { clockIn, clockOut, requestRegularization, reviewRegularization } from '@/app/actions/attendance'

interface AttendanceRecord {
  id: string
  date: string
  checkInAt: Date | null
  checkOutAt: Date | null
  workedMinutes: number | null
  status: string
  isRegularized: boolean
}

interface PendingRequest {
  id: string
  userId: string
  userName: string
  date: string
  reason: string
  createdAt: Date
}

interface TeamRow {
  userId: string
  userName: string
  status: string | null
  checkInAt: Date | null
  checkOutAt: Date | null
}

function fmtTime(d: Date | null): string {
  if (!d) return '—'
  return new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

function getLocation(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, (err) => reject(new Error(err.message)), { enableHighAccuracy: true, timeout: 10000 })
  })
}

export function AttendanceClient({
  todayRecord,
  history,
  canManage,
  pendingRequests,
  teamToday,
}: {
  todayRecord: AttendanceRecord | null
  history: AttendanceRecord[]
  canManage: boolean
  pendingRequests: PendingRequest[]
  teamToday: TeamRow[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showRequest, setShowRequest] = useState(false)
  const [reviewingId, setReviewingId] = useState<string | null>(null)

  function handleClock(action: 'in' | 'out') {
    setError(null)
    startTransition(async () => {
      try {
        const pos = await getLocation()
        const { latitude, longitude } = pos.coords
        if (action === 'in') await clockIn(latitude, longitude)
        else await clockOut(latitude, longitude)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : `Failed to clock ${action}`)
      }
    })
  }

  function handleRequest(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        const date = String(formData.get('date') ?? '')
        const checkIn = String(formData.get('checkInTime') ?? '')
        const checkOut = String(formData.get('checkOutTime') ?? '')
        await requestRegularization({
          date,
          requestedCheckInAt: checkIn ? `${date}T${checkIn}:00` : null,
          requestedCheckOutAt: checkOut ? `${date}T${checkOut}:00` : null,
          reason: String(formData.get('reason') ?? ''),
        })
        setShowRequest(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to submit request')
      }
    })
  }

  function handleReview(id: string, action: 'approved' | 'rejected') {
    setError(null)
    setReviewingId(id)
    startTransition(async () => {
      try {
        await reviewRegularization(id, action)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to review')
      } finally {
        setReviewingId(null)
      }
    })
  }

  return (
    <>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="bg-white border border-stone-200 rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
              <Clock className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-stone-900">
                {todayRecord?.checkInAt ? `Checked in at ${fmtTime(todayRecord.checkInAt)}` : 'Not checked in yet'}
              </p>
              <p className="text-xs text-stone-500">
                {todayRecord?.checkOutAt ? `Checked out at ${fmtTime(todayRecord.checkOutAt)}` : todayRecord?.checkInAt ? 'Still on the clock' : 'Clock in to start your day'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowRequest(true)}
              className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50"
            >
              Request correction
            </button>
            {!todayRecord?.checkInAt ? (
              <button onClick={() => handleClock('in')} disabled={isPending} className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Clock in
              </button>
            ) : !todayRecord?.checkOutAt ? (
              <button onClick={() => handleClock('out')} disabled={isPending} className="h-10 px-5 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800 disabled:opacity-50 flex items-center gap-2">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />} Clock out
              </button>
            ) : (
              <span className="h-10 px-4 flex items-center text-sm text-stone-400">Day complete</span>
            )}
          </div>
        </div>
      </div>

      {showRequest && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">Request a correction</h3>
            <form action={handleRequest} className="space-y-4">
              <input name="date" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input name="checkInTime" type="time" placeholder="Check-in" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                <input name="checkOutTime" type="time" placeholder="Check-out" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              </div>
              <textarea name="reason" required placeholder="Reason for correction" className="w-full h-20 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
              <div className="flex gap-3">
                <button type="submit" disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  Submit
                </button>
                <button type="button" onClick={() => setShowRequest(false)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {canManage && pendingRequests.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Pending corrections ({pendingRequests.length})</h2>
          </div>
          <div className="divide-y divide-stone-50">
            {pendingRequests.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{r.userName} · {r.date}</p>
                  <p className="text-xs text-stone-500">{r.reason}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleReview(r.id, 'approved')} disabled={isPending && reviewingId === r.id} className="h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50">
                    Approve
                  </button>
                  <button onClick={() => handleReview(r.id, 'rejected')} disabled={isPending && reviewingId === r.id} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50">
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {canManage && teamToday.length > 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Team today</h2>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Check-in</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Check-out</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {teamToday.map((t) => (
                <tr key={t.userId} className="hover:bg-stone-50">
                  <td className="px-4 py-3 text-sm text-stone-900">{t.userName}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{fmtTime(t.checkInAt)}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{fmtTime(t.checkOutAt)}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{t.status ?? 'absent'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-100">
          <h2 className="font-semibold text-stone-900">Your history (last 30 days)</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-100">
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Check-in</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Check-out</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Worked</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {history.map((h) => (
              <tr key={h.id} className="hover:bg-stone-50">
                <td className="px-4 py-3 text-sm text-stone-900">{h.date}{h.isRegularized && <span className="ml-2 text-xs text-amber-600">(regularized)</span>}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{fmtTime(h.checkInAt)}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{fmtTime(h.checkOutAt)}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{h.workedMinutes ? `${Math.floor(h.workedMinutes / 60)}h ${h.workedMinutes % 60}m` : '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{h.status}</td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-stone-400">No attendance records yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
