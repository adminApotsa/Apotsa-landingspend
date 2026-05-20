'use client'

import { useState, useTransition } from 'react'
import { processPayout } from '@/app/actions/reimbursements'
import { formatINR } from '@/lib/utils'
import { Loader2, CreditCard, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react'

interface Row {
  id: string; amountPaise: number; status: string; createdAt: Date;
  updatedAt: Date; vendor: string; employeeName: string; employeeEmail: string;
  cashfreeTransferId: string | null; failureReason: string | null;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  queued: { label: 'Queued', color: 'bg-amber-100 text-amber-700', icon: <Clock className="h-3.5 w-3.5" /> },
  processing: { label: 'Processing', color: 'bg-blue-100 text-blue-700', icon: <Loader2 className="h-3.5 w-3.5 animate-spin" /> },
  paid: { label: 'Paid', color: 'bg-green-100 text-green-700', icon: <CheckCircle className="h-3.5 w-3.5" /> },
  failed: { label: 'Failed', color: 'bg-red-100 text-red-700', icon: <XCircle className="h-3.5 w-3.5" /> },
}

type Tab = 'queued' | 'processing' | 'paid' | 'failed' | 'all'

export function ReimbursementsClient({ rows, isAdmin }: { rows: Row[]; isAdmin: boolean }) {
  const [tab, setTab] = useState<Tab>('queued')
  const [error, setError] = useState<string | null>(null)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const filtered = tab === 'all' ? rows : rows.filter(r => r.status === tab)
  const queuedCount = rows.filter(r => r.status === 'queued').length

  function handleProcess(id: string) {
    setError(null)
    setProcessingId(id)
    startTransition(async () => {
      try {
        await processPayout(id)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Payout failed')
      } finally {
        setProcessingId(null)
      }
    })
  }

  const tabs: Tab[] = ['queued', 'processing', 'paid', 'failed', 'all']

  return (
    <>
      {error && (
        <div className="mb-4 flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {(['queued', 'processing', 'paid', 'failed'] as const).map(s => {
            const count = rows.filter(r => r.status === s).length
            const cfg = STATUS_CONFIG[s]
            return (
              <div key={s} className="bg-white rounded-xl border border-stone-200 p-4">
                <p className="text-sm text-stone-500 capitalize">{cfg.label}</p>
                <p className="text-2xl font-semibold text-stone-900 mt-1 tabular-nums">{count}</p>
              </div>
            )
          })}
        </div>
      )}

      <div className="flex gap-1 mb-6 flex-wrap">
        {tabs.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`h-9 px-4 rounded-lg text-sm font-medium capitalize transition-colors ${
              tab === t ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            {t === 'queued' ? `Queued (${queuedCount})` : t}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <CreditCard className="h-10 w-10 text-stone-200 mx-auto mb-3" />
            <p className="text-stone-500 text-sm">No {tab} reimbursements</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Date</th>
                  {isAdmin && <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Employee</th>}
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Vendor</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
                  {isAdmin && tab === 'queued' && <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filtered.map(row => {
                  const cfg = STATUS_CONFIG[row.status]
                  return (
                    <tr key={row.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 text-sm text-stone-500 whitespace-nowrap">
                        {new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <p className="text-sm font-medium text-stone-900">{row.employeeName}</p>
                          <p className="text-xs text-stone-400">{row.employeeEmail}</p>
                        </td>
                      )}
                      <td className="px-4 py-3 text-sm text-stone-900">
                        {row.vendor}
                        {row.failureReason && (
                          <p className="text-xs text-red-500 mt-0.5">{row.failureReason}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono font-medium text-stone-900 text-right tabular-nums">
                        {formatINR(row.amountPaise)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-xs font-medium ${cfg?.color ?? 'bg-stone-100 text-stone-600'}`}>
                          {cfg?.icon}
                          {cfg?.label ?? row.status}
                        </span>
                      </td>
                      {isAdmin && tab === 'queued' && (
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleProcess(row.id)}
                            disabled={isPending && processingId === row.id}
                            className="h-8 px-3 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1.5"
                          >
                            {isPending && processingId === row.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CreditCard className="h-3.5 w-3.5" />
                            )}
                            Process
                          </button>
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
