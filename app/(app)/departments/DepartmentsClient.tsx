'use client'

import { useState, useTransition } from 'react'
import { createDepartment, updateDepartment, deleteDepartment } from '@/app/actions/departments'
import { formatINR } from '@/lib/utils'
import { Plus, Pencil, Trash2, Loader2, Building2, X, Check } from 'lucide-react'

interface DeptRow {
  id: string; name: string; monthlyBudgetPaise: number;
  memberCount: number; monthlySpendPaise: number;
}

export function DepartmentsClient({ rows }: { rows: DeptRow[] }) {
  const [showAdd, setShowAdd] = useState(false)
  const [editId, setEditId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [budget, setBudget] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function startEdit(row: DeptRow) {
    setEditId(row.id)
    setName(row.name)
    setBudget((row.monthlyBudgetPaise / 100).toFixed(0))
  }

  function handleCreate() {
    setError(null)
    startTransition(async () => {
      try {
        await createDepartment(name, parseFloat(budget || '0'))
        setShowAdd(false)
        setName('')
        setBudget('')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create')
      }
    })
  }

  function handleUpdate() {
    if (!editId) return
    setError(null)
    startTransition(async () => {
      try {
        await updateDepartment(editId, name, parseFloat(budget || '0'))
        setEditId(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update')
      }
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Delete this department? This cannot be undone.')) return
    startTransition(async () => {
      try {
        await deleteDepartment(id)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete')
      }
    })
  }

  return (
    <>
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      <div className="flex justify-end mb-6">
        <button
          onClick={() => { setShowAdd(true); setName(''); setBudget('') }}
          className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> Add department
        </button>
      </div>

      {showAdd && (
        <div className="bg-white rounded-2xl border border-blue-200 p-5 mb-4">
          <h3 className="font-medium text-stone-900 mb-4">New department</h3>
          <div className="flex items-end gap-3 flex-wrap">
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Name</label>
              <input
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Engineering"
                className="h-9 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Monthly budget (₹)</label>
              <input
                type="number"
                value={budget}
                onChange={e => setBudget(e.target.value)}
                placeholder="0"
                className="h-9 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 w-36"
              />
            </div>
            <button
              onClick={handleCreate}
              disabled={!name.trim() || isPending}
              className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1.5"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              Create
            </button>
            <button onClick={() => setShowAdd(false)} className="h-9 w-9 flex items-center justify-center rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-500">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {rows.length === 0 && !showAdd ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-16 text-center">
          <Building2 className="h-10 w-10 text-stone-200 mx-auto mb-3" />
          <p className="text-stone-500 text-sm">No departments yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Name</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Members</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Budget / month</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Total spend</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {rows.map(row => (
                <tr key={row.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3">
                    {editId === row.id ? (
                      <div className="flex items-center gap-2">
                        <input
                          value={name}
                          onChange={e => setName(e.target.value)}
                          className="h-8 px-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-40"
                        />
                        <input
                          type="number"
                          value={budget}
                          onChange={e => setBudget(e.target.value)}
                          placeholder="Budget ₹"
                          className="h-8 px-2 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 w-28"
                        />
                        <button onClick={handleUpdate} disabled={isPending} className="h-7 w-7 flex items-center justify-center rounded-lg bg-green-600 text-white hover:bg-green-700">
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setEditId(null)} className="h-7 w-7 flex items-center justify-center rounded-lg border border-stone-200 hover:bg-stone-50 text-stone-500">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-stone-900">{row.name}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-stone-600 text-right tabular-nums">{row.memberCount}</td>
                  <td className="px-4 py-3 text-sm font-mono tabular-nums text-right text-stone-900">
                    {row.monthlyBudgetPaise > 0 ? formatINR(row.monthlyBudgetPaise) : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm font-mono tabular-nums text-right text-stone-900">
                    {formatINR(row.monthlySpendPaise)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => startEdit(row)} className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-100">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(row.id)} disabled={isPending} className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
