'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2, MessageSquare } from 'lucide-react'
import { createTicket, addComment, updateTicketStatus, assignTicket } from '@/app/actions/helpdesk'

interface Ticket { id: string; subject: string; description: string; category: string; status: string; userName: string; assignedToName: string | null; createdAt: Date }
interface Comment { id: string; userName: string; body: string; createdAt: Date }
interface Employee { id: string; name: string }

const STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const

export function HelpdeskClient({
  tickets, comments, canManage, employeeOptions,
}: {
  tickets: Ticket[]
  comments: Record<string, Comment[]>
  canManage: boolean
  employeeOptions: Employee[]
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)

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
        await createTicket({
          category: String(formData.get('category') ?? 'general'),
          subject: String(formData.get('subject') ?? ''),
          description: String(formData.get('description') ?? ''),
        })
        setShowCreate(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create ticket')
      }
    })
  }

  function handleComment(formData: FormData, ticketId: string) {
    setError(null)
    startTransition(async () => {
      try {
        await addComment(ticketId, String(formData.get('body') ?? ''))
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to comment')
      }
    })
  }

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex justify-end mb-4">
        <button onClick={() => setShowCreate(true)} className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Plus className="h-4 w-4" /> New ticket
        </button>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">New ticket</h3>
            <form action={handleCreate} className="space-y-3">
              <select name="category" defaultValue="general" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="general">General</option>
                <option value="it">IT</option>
                <option value="hr">HR</option>
                <option value="facilities">Facilities</option>
              </select>
              <input name="subject" required placeholder="Subject" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <textarea name="description" required placeholder="Describe the issue" className="w-full h-24 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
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
          {tickets.map((t) => (
            <div key={t.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <button onClick={() => setExpandedId(expandedId === t.id ? null : t.id)} className="text-left flex-1">
                  <p className="text-sm font-medium text-stone-900">{t.subject}</p>
                  <p className="text-xs text-stone-500">{t.userName} · {t.category} · {t.assignedToName ? `assigned to ${t.assignedToName}` : 'unassigned'}</p>
                </button>
                <div className="flex items-center gap-2">
                  {canManage ? (
                    <select
                      defaultValue={t.status}
                      onChange={(e) => run(() => updateTicketStatus(t.id, e.target.value as typeof STATUSES[number]))}
                      className="h-8 px-2 border border-stone-200 rounded-lg text-xs bg-white"
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  ) : (
                    <span className="text-xs text-stone-500 capitalize">{t.status.replace('_', ' ')}</span>
                  )}
                  <button onClick={() => setExpandedId(expandedId === t.id ? null : t.id)} className="h-8 w-8 flex items-center justify-center rounded-lg text-stone-400 hover:bg-stone-50">
                    <MessageSquare className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {expandedId === t.id && (
                <div className="mt-3 pl-2 border-l-2 border-stone-100 space-y-3">
                  <p className="text-sm text-stone-600">{t.description}</p>

                  {canManage && (
                    <select
                      defaultValue={t.assignedToName ? employeeOptions.find((e) => e.name === t.assignedToName)?.id ?? '' : ''}
                      onChange={(e) => e.target.value && run(() => assignTicket(t.id, e.target.value))}
                      className="h-8 px-2 border border-stone-200 rounded-lg text-xs bg-white"
                    >
                      <option value="">— Assign to —</option>
                      {employeeOptions.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                  )}

                  <div className="space-y-2">
                    {(comments[t.id] ?? []).map((c) => (
                      <div key={c.id} className="text-sm">
                        <span className="font-medium text-stone-900">{c.userName}:</span> <span className="text-stone-600">{c.body}</span>
                      </div>
                    ))}
                  </div>

                  <form action={(fd) => handleComment(fd, t.id)} className="flex gap-2">
                    <input name="body" placeholder="Add a comment…" className="flex-1 h-9 px-3 border border-stone-200 rounded-lg text-sm" />
                    <button type="submit" disabled={isPending} className="h-9 px-3 rounded-lg text-xs font-medium text-white bg-stone-900 hover:bg-stone-800 disabled:opacity-50 flex items-center gap-1">
                      {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Reply'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          ))}
          {tickets.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No tickets yet.</p>}
        </div>
      </div>
    </div>
  )
}
