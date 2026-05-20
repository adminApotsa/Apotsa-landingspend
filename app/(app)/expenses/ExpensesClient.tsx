'use client'

import { useState } from 'react'
import { formatINR } from '@/lib/utils'

interface ExpenseRow {
  id: string
  vendor: string
  amountPaise: number
  status: string
  category: string
  createdAt: Date
  submitterName: string
  departmentName: string
}

interface Props {
  rows: ExpenseRow[]
  isAdmin: boolean
  statusLabel: Record<string, string>
  statusColor: Record<string, string>
}

const STATUSES = ['all', 'draft', 'pending_l1', 'pending_l2', 'approved', 'rejected', 'reimbursed']
const STATUS_DISPLAY: Record<string, string> = {
  all: 'All', draft: 'Draft', pending_l1: 'Pending',
  pending_l2: 'In review', approved: 'Approved', rejected: 'Rejected', reimbursed: 'Paid',
}

export function ExpensesClient({ rows, isAdmin, statusLabel, statusColor }: Props) {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const filtered = rows.filter(r => {
    const matchStatus = filter === 'all' || r.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q || r.vendor.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || r.submitterName.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  if (rows.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-stone-200 p-16 text-center">
        <p className="text-stone-500 text-sm mb-3">No expenses yet</p>
        <a href="/expenses/submit" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Submit your first expense →
        </a>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200">
      <div className="p-4 border-b border-stone-100 flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search vendor, category…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="h-9 px-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-52"
        />
        <div className="flex gap-1 flex-wrap">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors ${
                filter === s
                  ? 'bg-stone-900 text-white'
                  : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
              }`}
            >
              {STATUS_DISPLAY[s]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center text-stone-500 text-sm">No expenses match your filter</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Vendor</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Category</th>
                {isAdmin && <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Submitted by</th>}
                {isAdmin && <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Department</th>}
                <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {filtered.map(row => (
                <tr key={row.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-4 py-3 text-sm text-stone-500 whitespace-nowrap">
                    {new Date(row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-stone-900">{row.vendor}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{row.category}</td>
                  {isAdmin && <td className="px-4 py-3 text-sm text-stone-600">{row.submitterName}</td>}
                  {isAdmin && <td className="px-4 py-3 text-sm text-stone-600">{row.departmentName}</td>}
                  <td className="px-4 py-3 text-sm font-mono font-medium text-stone-900 text-right tabular-nums">
                    {formatINR(row.amountPaise)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex h-6 px-2.5 items-center rounded-full text-xs font-medium ${statusColor[row.status] ?? 'bg-stone-100 text-stone-600'}`}>
                      {statusLabel[row.status] ?? row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
