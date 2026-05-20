'use client'

import { useState, useTransition } from 'react'
import { approveExpense, rejectExpense } from '@/app/actions/approvals'
import { formatINR } from '@/lib/utils'
import { CheckCircle, XCircle, Loader2, Receipt } from 'lucide-react'

interface ExpenseRow {
  id: string; vendor: string; amountPaise: number; category: string;
  status: string; submitterName: string; submitterEmail: string;
  departmentName: string; createdAt: Date; description: string | null;
  receiptUrl: string | null;
}

const STATUS_COLOR: Record<string, string> = {
  pending_l1: 'bg-amber-100 text-amber-700',
  pending_l2: 'bg-blue-100 text-blue-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  reimbursed: 'bg-emerald-100 text-emerald-700',
  draft: 'bg-stone-100 text-stone-600',
}

const STATUS_LABEL: Record<string, string> = {
  pending_l1: 'Pending L1', pending_l2: 'Pending L2',
  approved: 'Approved', rejected: 'Rejected', reimbursed: 'Paid', draft: 'Draft',
}

export function ApprovalsClient({ pendingRows, allRows, isAdmin }: {
  pendingRows: ExpenseRow[]
  allRows: ExpenseRow[]
  isAdmin: boolean
}) {
  const [tab, setTab] = useState<'pending' | 'all'>('pending')
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const rows = tab === 'pending' ? pendingRows : allRows

  function handleApprove(id: string) {
    setError(null)
    startTransition(async () => {
      try {
        await approveExpense(id)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to approve')
      }
    })
  }

  function handleReject() {
    if (!rejectId || !rejectReason.trim()) return
    setError(null)
    startTransition(async () => {
      try {
        await rejectExpense(rejectId, rejectReason.trim())
        setRejectId(null)
        setRejectReason('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to reject')
      }
    })
  }

  return (
    <>
      {/* Reject modal */}
      {rejectId && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">Reject expense</h3>
            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Reason for rejection (required)…"
              rows={4}
              className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={handleReject}
                disabled={!rejectReason.trim() || isPending}
                className="h-10 px-5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Reject
              </button>
              <button
                onClick={() => { setRejectId(null); setRejectReason('') }}
                className="h-10 px-5 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Tabs */}
      {isAdmin && (
        <div className="flex gap-1 mb-6">
          {(['pending', 'all'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`h-9 px-4 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
            >
              {t === 'pending' ? `Pending (${pendingRows.length})` : `All team requests`}
            </button>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200">
        {rows.length === 0 ? (
          <div className="p-16 text-center">
            <CheckCircle className="h-10 w-10 text-stone-200 mx-auto mb-3" />
            <p className="text-stone-500 text-sm">
              {tab === 'pending' ? 'All caught up! No pending approvals.' : 'No expenses found.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Submitted</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Vendor</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Category</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
                  {tab === 'pending' && <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {rows.map(row => (
                  <tr key={row.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-stone-500 whitespace-nowrap">
                      {new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-stone-900">{row.submitterName}</p>
                      <p className="text-xs text-stone-400">{row.departmentName}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-stone-900">{row.vendor}</p>
                      {row.description && <p className="text-xs text-stone-400 truncate max-w-48">{row.description}</p>}
                    </td>
                    <td className="px-4 py-3 text-sm text-stone-600">{row.category}</td>
                    <td className="px-4 py-3 text-sm font-mono font-medium text-stone-900 text-right tabular-nums">
                      {formatINR(row.amountPaise)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex h-6 px-2.5 items-center rounded-full text-xs font-medium ${STATUS_COLOR[row.status] ?? 'bg-stone-100 text-stone-600'}`}>
                        {STATUS_LABEL[row.status] ?? row.status}
                      </span>
                    </td>
                    {tab === 'pending' && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {row.receiptUrl && (
                            <a href={row.receiptUrl} target="_blank" rel="noopener noreferrer"
                              className="h-8 w-8 flex items-center justify-center rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-500">
                              <Receipt className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            onClick={() => handleApprove(row.id)}
                            disabled={isPending}
                            className="h-8 px-3 bg-green-600 text-white text-xs font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-1"
                          >
                            <CheckCircle className="h-3.5 w-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => setRejectId(row.id)}
                            disabled={isPending}
                            className="h-8 px-3 bg-white border border-stone-200 text-red-600 text-xs font-medium rounded-lg hover:bg-red-50 disabled:opacity-50 flex items-center gap-1"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
