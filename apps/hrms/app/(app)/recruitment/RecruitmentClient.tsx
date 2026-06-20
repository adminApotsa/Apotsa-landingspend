'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2, ChevronDown, ChevronRight } from 'lucide-react'
import { createJobPosting, closeJobPosting, reopenJobPosting, addCandidate, updateCandidateStage } from '@/app/actions/recruitment'

interface Posting { id: string; title: string; departmentName: string | null; status: string; createdAt: Date }
interface Candidate { id: string; jobPostingId: string; name: string; email: string; phone: string | null; stage: string; notes: string | null }
interface Department { id: string; name: string }

const STAGES = ['sourced', 'screening', 'interview', 'offer', 'hired', 'rejected'] as const

export function RecruitmentClient({
  postings, candidates, departmentOptions,
}: {
  postings: Posting[]
  candidates: Candidate[]
  departmentOptions: Department[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showAddCandidate, setShowAddCandidate] = useState<string | null>(null)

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

  function handleCreate(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await createJobPosting(String(formData.get('title') ?? ''), String(formData.get('departmentId') || '') || undefined, String(formData.get('description') || '') || undefined)
        setShowCreate(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create posting')
      }
    })
  }

  function handleAddCandidate(formData: FormData, jobPostingId: string) {
    setError(null)
    startTransition(async () => {
      try {
        await addCandidate({
          jobPostingId,
          name: String(formData.get('name') ?? ''),
          email: String(formData.get('email') ?? ''),
          phone: String(formData.get('phone') || '') || undefined,
          notes: String(formData.get('notes') || '') || undefined,
        })
        setShowAddCandidate(null)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add candidate')
      }
    })
  }

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowCreate(true)} className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus className="h-4 w-4" /> New job posting
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">New job posting</h3>
            <form action={handleCreate} className="space-y-3">
              <input name="title" required placeholder="Title (e.g. Backend Engineer)" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <select name="departmentId" defaultValue="" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="">— Department (optional) —</option>
                {departmentOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <textarea name="description" placeholder="Description (optional)" className="w-full h-20 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
              <div className="flex gap-3">
                <button type="submit" disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">Create</button>
                <button type="button" onClick={() => setShowCreate(false)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="divide-y divide-stone-50">
          {postings.map((p) => {
            const postingCandidates = candidates.filter((c) => c.jobPostingId === p.id)
            const isExpanded = expandedId === p.id
            return (
              <div key={p.id}>
                <button onClick={() => setExpandedId(isExpanded ? null : p.id)} className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-stone-50">
                  <div className="flex items-center gap-2">
                    {isExpanded ? <ChevronDown className="h-3.5 w-3.5 text-stone-400" /> : <ChevronRight className="h-3.5 w-3.5 text-stone-400" />}
                    <div>
                      <p className="text-sm font-medium text-stone-900">{p.title}</p>
                      <p className="text-xs text-stone-500">{p.departmentName ?? 'No department'} · {postingCandidates.length} candidate{postingCandidates.length === 1 ? '' : 's'}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${p.status === 'open' ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-500'}`}>{p.status}</span>
                </button>

                {isExpanded && (
                  <div className="px-6 pb-4 pl-12 space-y-3">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setShowAddCandidate(p.id)} className="h-8 px-3 rounded-lg text-xs font-medium text-white bg-stone-900 hover:bg-stone-800">+ Add candidate</button>
                      {p.status === 'open' ? (
                        <button onClick={() => run(() => closeJobPosting(p.id))} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200">Close posting</button>
                      ) : (
                        <button onClick={() => run(() => reopenJobPosting(p.id))} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200">Reopen posting</button>
                      )}
                    </div>

                    {showAddCandidate === p.id && (
                      <form action={(fd) => handleAddCandidate(fd, p.id)} className="flex flex-wrap gap-2 bg-stone-50 rounded-xl p-3">
                        <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[140px]" />
                        <input name="email" type="email" required placeholder="Email" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[160px]" />
                        <input name="phone" placeholder="Phone (optional)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
                        <input name="notes" placeholder="Notes (optional)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[140px]" />
                        <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Add'}
                        </button>
                      </form>
                    )}

                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-stone-100">
                            <th className="py-2 text-left text-xs font-medium text-stone-500">Candidate</th>
                            <th className="py-2 text-left text-xs font-medium text-stone-500">Contact</th>
                            <th className="py-2 text-left text-xs font-medium text-stone-500">Notes</th>
                            <th className="py-2 text-left text-xs font-medium text-stone-500">Stage</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-50">
                          {postingCandidates.map((c) => (
                            <tr key={c.id}>
                              <td className="py-2 text-sm text-stone-900">{c.name}</td>
                              <td className="py-2 text-sm text-stone-600">{c.email}{c.phone ? ` · ${c.phone}` : ''}</td>
                              <td className="py-2 text-sm text-stone-500">{c.notes ?? '—'}</td>
                              <td className="py-2">
                                <select
                                  defaultValue={c.stage}
                                  onChange={(e) => run(() => updateCandidateStage(c.id, e.target.value as typeof STAGES[number]))}
                                  className="h-8 px-2 border border-stone-200 rounded-lg text-xs bg-white"
                                >
                                  {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                              </td>
                            </tr>
                          ))}
                          {postingCandidates.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-sm text-stone-400">No candidates yet.</td></tr>}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
          {postings.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No job postings yet.</p>}
        </div>
      </div>
    </div>
  )
}
