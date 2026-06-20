'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2, Upload, CalendarPlus } from 'lucide-react'
import {
  applyLeave, cancelLeave, reviewLeave,
  createLeaveType, deleteLeaveType, allocateLeaveBalance,
  createHoliday, deleteHoliday, bulkImportHolidays,
} from '@/app/actions/leave'

interface LeaveType { id: string; name: string; code: string | null; annualQuotaDays: number; carryForwardLimitDays: number; isPaid: boolean }
interface Balance { leaveTypeId: string; leaveTypeName: string; allocatedDays: number; usedDays: number; carriedForwardDays: number }
interface MyRequest { id: string; leaveTypeName: string; startDate: string; endDate: string; totalDays: number; status: string; reason: string | null }
interface PendingRequest { id: string; userId: string; userName: string; leaveTypeName: string; startDate: string; endDate: string; totalDays: number; reason: string | null }
interface Holiday { id: string; name: string; date: string }
interface EmployeeOption { id: string; name: string }

const TABS = ['My leave', 'Approvals', 'Holidays', 'Leave types'] as const

export function LeaveClient({
  types, balances, myRequests, pendingRequests, upcomingHolidays, employeeOptions, canManage, year,
}: {
  types: LeaveType[]
  balances: Balance[]
  myRequests: MyRequest[]
  pendingRequests: PendingRequest[]
  upcomingHolidays: Holiday[]
  employeeOptions: EmployeeOption[]
  canManage: boolean
  year: number
}) {
  const router = useRouter()
  const visibleTabs = canManage ? TABS : TABS.filter((t) => t === 'My leave' || t === 'Holidays')
  const [tab, setTab] = useState<typeof TABS[number]>('My leave')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showApply, setShowApply] = useState(false)
  const csvRef = useRef<HTMLInputElement>(null)
  const [importResults, setImportResults] = useState<{ row: number; ok: boolean; error?: string }[] | null>(null)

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

  function handleApply(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await applyLeave({
          leaveTypeId: String(formData.get('leaveTypeId') ?? ''),
          startDate: String(formData.get('startDate') ?? ''),
          endDate: String(formData.get('endDate') ?? ''),
          reason: String(formData.get('reason') ?? ''),
        })
        setShowApply(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to apply')
      }
    })
  }

  function handleCsvFile(file: File) {
    setError(null)
    setImportResults(null)
    startTransition(async () => {
      try {
        const text = await file.text()
        const lines = text.trim().split(/\r?\n/)
        const rows = lines.slice(1).map((line) => {
          const [name, date] = line.split(',').map((c) => c.trim())
          return { name, date }
        })
        const results = await bulkImportHolidays(rows)
        setImportResults(results)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to import')
      }
    })
  }

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-1 mb-4 border-b border-stone-200">
        {visibleTabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}
          >
            {t}{t === 'Approvals' && pendingRequests.length > 0 ? ` (${pendingRequests.length})` : ''}
          </button>
        ))}
      </div>

      {tab === 'My leave' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {balances.map((b) => (
              <div key={b.leaveTypeId} className="bg-white border border-stone-200 rounded-2xl p-5">
                <p className="text-stone-500 text-sm">{b.leaveTypeName}</p>
                <p className="text-2xl font-semibold text-stone-900 mt-1 tabular-nums">
                  {(b.allocatedDays + b.carriedForwardDays - b.usedDays).toFixed(1)}
                </p>
                <p className="text-xs text-stone-400 mt-1">of {(b.allocatedDays + b.carriedForwardDays).toFixed(1)} days · {year}</p>
              </div>
            ))}
            {balances.length === 0 && <p className="text-sm text-stone-400 col-span-4">No leave balance allocated yet — contact HR.</p>}
          </div>

          <div className="flex justify-end mb-4">
            <button onClick={() => setShowApply(true)} className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <CalendarPlus className="h-4 w-4" /> Apply for leave
            </button>
          </div>

          {showApply && (
            <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
                <h3 className="font-semibold text-stone-900 mb-4">Apply for leave</h3>
                <form action={handleApply} className="space-y-4">
                  <select name="leaveTypeId" required className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    <option value="">— Leave type —</option>
                    {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <input name="startDate" type="date" required className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                    <input name="endDate" type="date" required className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                  </div>
                  <textarea name="reason" placeholder="Reason (optional)" className="w-full h-20 px-3 py-2 border border-stone-200 rounded-lg text-sm" />
                  <div className="flex gap-3">
                    <button type="submit" disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">
                      Submit
                    </button>
                    <button type="button" onClick={() => setShowApply(false)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-stone-100">
              <h2 className="font-semibold text-stone-900">My requests</h2>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Dates</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Days</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {myRequests.map((r) => (
                  <tr key={r.id} className="hover:bg-stone-50">
                    <td className="px-4 py-3 text-sm text-stone-900">{r.leaveTypeName}</td>
                    <td className="px-4 py-3 text-sm text-stone-600">{r.startDate} – {r.endDate}</td>
                    <td className="px-4 py-3 text-sm text-stone-600">{r.totalDays}</td>
                    <td className="px-4 py-3 text-sm text-stone-600 capitalize">{r.status}</td>
                    <td className="px-4 py-3 text-right">
                      {r.status === 'pending' && (
                        <button onClick={() => run(() => cancelLeave(r.id))} disabled={isPending} className="text-xs text-red-600 hover:underline">Cancel</button>
                      )}
                    </td>
                  </tr>
                ))}
                {myRequests.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-sm text-stone-400">No leave requests yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'Approvals' && canManage && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <div className="divide-y divide-stone-50">
            {pendingRequests.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-6 py-3">
                <div>
                  <p className="text-sm font-medium text-stone-900">{r.userName} · {r.leaveTypeName}</p>
                  <p className="text-xs text-stone-500">{r.startDate} – {r.endDate} ({r.totalDays} day{r.totalDays !== 1 ? 's' : ''}){r.reason ? ` · ${r.reason}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => run(() => reviewLeave(r.id, 'approved'))} disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50">Approve</button>
                  <button onClick={() => run(() => reviewLeave(r.id, 'rejected'))} disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50">Reject</button>
                </div>
              </div>
            ))}
            {pendingRequests.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No pending requests.</p>}
          </div>
        </div>
      )}

      {tab === 'Holidays' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {canManage && (
            <div className="flex gap-2 p-4 border-b border-stone-100">
              <form action={(fd) => run(() => createHoliday(String(fd.get('name')), String(fd.get('date'))))} className="flex gap-2 flex-1">
                <input name="name" required placeholder="Holiday name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
                <input name="date" type="date" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
                <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
                </button>
              </form>
              <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCsvFile(f) }} />
              <button onClick={() => csvRef.current?.click()} disabled={isPending} className="h-9 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50 flex items-center gap-1">
                <Upload className="h-3.5 w-3.5" /> Import CSV
              </button>
            </div>
          )}
          {importResults && (
            <div className="px-4 py-3 text-sm border-b border-stone-100">
              <p className="font-medium text-stone-900">Imported {importResults.filter((r) => r.ok).length}, failed {importResults.filter((r) => !r.ok).length}</p>
            </div>
          )}
          <div className="divide-y divide-stone-50">
            {upcomingHolidays.map((h) => (
              <div key={h.id} className="flex items-center justify-between px-6 py-3">
                <span className="text-sm text-stone-900">{h.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-stone-500">{h.date}</span>
                  {canManage && <button onClick={() => run(() => deleteHoliday(h.id))} className="text-xs text-red-600 hover:underline">Remove</button>}
                </div>
              </div>
            ))}
            {upcomingHolidays.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No upcoming holidays.</p>}
          </div>
        </div>
      )}

      {tab === 'Leave types' && canManage && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <form
              action={(fd) => run(() => createLeaveType({
                name: String(fd.get('name')),
                code: String(fd.get('code') || ''),
                annualQuotaDays: Number(fd.get('annualQuotaDays')) || 0,
                carryForwardLimitDays: Number(fd.get('carryForwardLimitDays')) || 0,
                isPaid: fd.get('isPaid') === 'on',
              }))}
              className="flex flex-wrap gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[120px]" />
              <input name="code" placeholder="Code" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-24" />
              <input name="annualQuotaDays" type="number" step="0.5" placeholder="Annual quota" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <input name="carryForwardLimitDays" type="number" step="0.5" placeholder="Carry-forward limit" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-40" />
              <label className="flex items-center gap-1.5 text-sm text-stone-600"><input type="checkbox" name="isPaid" defaultChecked /> Paid</label>
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {types.map((t) => (
                <div key={t.id} className="flex items-center justify-between px-4 py-3">
                  <span className="text-sm text-stone-700">{t.name} <span className="text-stone-400">· {t.annualQuotaDays} days/yr{t.isPaid ? '' : ' · unpaid'}</span></span>
                  <button onClick={() => run(() => deleteLeaveType(t.id))} className="text-xs text-red-600 hover:underline">Remove</button>
                </div>
              ))}
              {types.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No leave types yet.</p>}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 p-4">
            <h3 className="font-semibold text-stone-900 mb-3 text-sm">Allocate balance</h3>
            <form
              action={(fd) => run(() => allocateLeaveBalance({
                userId: String(fd.get('userId')),
                leaveTypeId: String(fd.get('leaveTypeId')),
                year,
                allocatedDays: Number(fd.get('allocatedDays')) || 0,
                carriedForwardDays: Number(fd.get('carriedForwardDays')) || 0,
              }))}
              className="flex flex-wrap gap-2"
            >
              <select name="userId" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="">— Employee —</option>
                {employeeOptions.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
              <select name="leaveTypeId" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="">— Leave type —</option>
                {types.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
              <input name="allocatedDays" type="number" step="0.5" placeholder="Allocated days" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-36" />
              <input name="carriedForwardDays" type="number" step="0.5" placeholder="Carried forward" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-36" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">
                Allocate for {year}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
