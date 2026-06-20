'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2 } from 'lucide-react'
import { confirmProbation, extendProbation, createReviewCycle, closeReviewCycle, createReview } from '@/app/actions/hr-ops'

interface Probationer { userId: string; name: string; probationEndDate: string | null; dateOfJoining: string }
interface Cycle { id: string; name: string; startDate: string; endDate: string; status: string }
interface Review { id: string; cycleId: string; cycleName: string; userName: string; reviewerName: string; rating: number | null; status: string }
interface Employee { id: string; name: string }

const TABS = ['Probation', 'Performance'] as const

export function HrOpsClient({
  onProbation, cycles, reviews, employeeOptions,
}: {
  onProbation: Probationer[]
  cycles: Cycle[]
  reviews: Review[]
  employeeOptions: Employee[]
}) {
  const router = useRouter()
  const [tab, setTab] = useState<typeof TABS[number]>('Probation')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [extendingFor, setExtendingFor] = useState<string | null>(null)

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

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-1 mb-4 border-b border-stone-200">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Probation' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="divide-y divide-stone-50">
            {onProbation.map((p) => (
              <div key={p.userId} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{p.name}</p>
                  <p className="text-xs text-stone-500">Joined {p.dateOfJoining} · Probation ends {p.probationEndDate}</p>
                </div>
                <div className="flex gap-2 items-center">
                  {extendingFor === p.userId ? (
                    <form
                      action={(fd) => run(() => extendProbation(p.userId, String(fd.get('date'))).then(() => setExtendingFor(null)))}
                      className="flex gap-2"
                    >
                      <input name="date" type="date" required className="h-8 px-2 border border-stone-200 rounded-lg text-xs" />
                      <button type="submit" disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200">Save</button>
                    </form>
                  ) : (
                    <button onClick={() => setExtendingFor(p.userId)} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200">Extend</button>
                  )}
                  <button
                    onClick={() => run(() => confirmProbation(p.userId, new Date().toISOString().slice(0, 10)))}
                    disabled={isPending}
                    className="h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            ))}
            {onProbation.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No one is currently on probation.</p>}
          </div>
        </div>
      )}

      {tab === 'Performance' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <form
              action={(fd) => run(() => createReviewCycle(String(fd.get('name')), String(fd.get('startDate')), String(fd.get('endDate'))))}
              className="flex flex-wrap gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Cycle name (e.g. H1 2026)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[160px]" />
              <input name="startDate" type="date" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
              <input name="endDate" type="date" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} New cycle
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {cycles.map((c) => (
                <div key={c.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-stone-700">{c.name} <span className="text-stone-400">· {c.startDate} – {c.endDate} · {c.status}</span></span>
                  {c.status === 'open' && (
                    <button onClick={() => run(() => closeReviewCycle(c.id))} className="text-xs text-stone-600 hover:underline">Close cycle</button>
                  )}
                </div>
              ))}
              {cycles.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No review cycles yet.</p>}
            </div>
          </div>

          {cycles.length > 0 && (
            <div className="bg-white rounded-2xl border border-stone-200 p-4">
              <h3 className="font-semibold text-stone-900 mb-3 text-sm">Assign a review</h3>
              <form
                action={(fd) => run(() => createReview(String(fd.get('cycleId')), String(fd.get('userId')), String(fd.get('reviewerId'))))}
                className="flex flex-wrap gap-2"
              >
                <select name="cycleId" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                  <option value="">— Cycle —</option>
                  {cycles.filter((c) => c.status === 'open').map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select name="userId" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                  <option value="">— Employee —</option>
                  {employeeOptions.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <select name="reviewerId" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                  <option value="">— Reviewer —</option>
                  {employeeOptions.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">Assign</button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100"><h2 className="font-semibold text-stone-900 text-sm">Reviews</h2></div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Cycle</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Reviewer</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Rating</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {reviews.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 text-sm text-stone-900">{r.userName}</td>
                    <td className="px-4 py-3 text-sm text-stone-600">{r.cycleName}</td>
                    <td className="px-4 py-3 text-sm text-stone-600">{r.reviewerName}</td>
                    <td className="px-4 py-3 text-sm text-stone-600">{r.rating ?? '—'}</td>
                    <td className="px-4 py-3 text-sm text-stone-600 capitalize">{r.status}</td>
                  </tr>
                ))}
                {reviews.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-stone-400">No reviews yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
