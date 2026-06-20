'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Loader2, Send } from 'lucide-react'
import { createPayrollRun, approvePayrollRun, disbursePayslip, markPayrollRunPaid, upsertSalaryStructure } from '@/app/actions/payroll'

interface Run { id: string; periodMonth: number; periodYear: number; status: string; totalNetPaise: number }
interface Employee { id: string; name: string; hasStructure: boolean; annualCtcPaise: number | null }
interface Payslip { id: string; userName: string; grossPaise: number; totalDeductionsPaise: number; netPayPaise: number; disbursementStatus: string }

function formatINR(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function PayrollClient({
  runs, employees, selectedRun, selectedPayslips, canDisburse,
}: {
  runs: Run[]
  employees: Employee[]
  selectedRun: { id: string; periodMonth: number; periodYear: number; status: string } | null
  selectedPayslips: Payslip[]
  canDisburse: boolean
}) {
  const router = useRouter()
  const [tab, setTab] = useState<'runs' | 'structures'>(selectedRun ? 'runs' : 'runs')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [showStructureFor, setShowStructureFor] = useState<string | null>(null)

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

  function handleCreateRun(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        const result = await createPayrollRun(Number(formData.get('month')), Number(formData.get('year')))
        router.push(`/payroll?run=${result.id}`)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create run')
      }
    })
  }

  function handleStructure(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await upsertSalaryStructure({
          userId: String(formData.get('userId')),
          effectiveFrom: String(formData.get('effectiveFrom')),
          annualCtcPaise: Math.round(Number(formData.get('annualCtc')) * 100),
          basicPaise: Math.round(Number(formData.get('basic')) * 100),
          hraPaise: Math.round(Number(formData.get('hra')) * 100),
          specialAllowancePaise: Math.round(Number(formData.get('specialAllowance')) * 100),
          professionalTaxPaise: Math.round(Number(formData.get('professionalTax')) * 100),
        })
        setShowStructureFor(null)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save structure')
      }
    })
  }

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="flex gap-1 mb-4 border-b border-stone-200">
        {(['runs', 'structures'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}
          >
            {t === 'runs' ? 'Payroll runs' : 'Salary structures'}
          </button>
        ))}
      </div>

      {tab === 'structures' && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-stone-100">
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Employee</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Annual CTC</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {employees.map((e) => (
                <tr key={e.id} className="hover:bg-stone-50">
                  <td className="px-4 py-3 text-sm text-stone-900">{e.name}</td>
                  <td className="px-4 py-3 text-sm text-stone-600">{e.annualCtcPaise != null ? formatINR(e.annualCtcPaise) : '— not set —'}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => setShowStructureFor(e.id)} className="text-xs text-blue-600 hover:underline">
                      {e.hasStructure ? 'Update CTC' : 'Set CTC'}
                    </button>
                  </td>
                </tr>
              ))}
              {employees.length === 0 && <tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-stone-400">No employees yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {showStructureFor && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">CTC structure — {employees.find((e) => e.id === showStructureFor)?.name}</h3>
            <form action={handleStructure} className="space-y-3">
              <input type="hidden" name="userId" value={showStructureFor} />
              <input name="effectiveFrom" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <input name="annualCtc" type="number" required placeholder="Annual CTC (₹)" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <div className="grid grid-cols-3 gap-2">
                <input name="basic" type="number" required placeholder="Basic/mo" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                <input name="hra" type="number" placeholder="HRA/mo" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                <input name="specialAllowance" type="number" placeholder="Special/mo" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              </div>
              <input name="professionalTax" type="number" placeholder="Professional tax/mo (₹)" className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              <p className="text-xs text-stone-400">PF (12% of basic, ₹15k ceiling) and ESIC (if gross ≤ ₹21k/mo) are computed automatically. TDS shown on payslips is an estimate only.</p>
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50">Save</button>
                <button type="button" onClick={() => setShowStructureFor(null)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {tab === 'runs' && (
        <>
          {canDisburse && (
            <form action={handleCreateRun} className="flex gap-2 mb-4">
              <select name="month" defaultValue={new Date().getMonth() + 1} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}
              </select>
              <input name="year" type="number" defaultValue={new Date().getFullYear()} className="h-10 px-3 border border-stone-200 rounded-lg text-sm w-24" />
              <button type="submit" disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Create run
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden md:col-span-1">
              <div className="px-4 py-3 border-b border-stone-100"><h2 className="font-semibold text-stone-900 text-sm">Runs</h2></div>
              <div className="divide-y divide-stone-50">
                {runs.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => router.push(`/payroll?run=${r.id}`)}
                    className={`w-full text-left px-4 py-3 hover:bg-stone-50 ${selectedRun?.id === r.id ? 'bg-blue-50' : ''}`}
                  >
                    <p className="text-sm font-medium text-stone-900">{MONTHS[r.periodMonth - 1]} {r.periodYear}</p>
                    <p className="text-xs text-stone-500 capitalize">{r.status} · {formatINR(r.totalNetPaise)}</p>
                  </button>
                ))}
                {runs.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No payroll runs yet.</p>}
              </div>
            </div>

            <div className="md:col-span-2">
              {selectedRun ? (
                <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
                  <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                    <h2 className="font-semibold text-stone-900 text-sm">{MONTHS[selectedRun.periodMonth - 1]} {selectedRun.periodYear} · {selectedRun.status}</h2>
                    {canDisburse && (
                      <div className="flex gap-2">
                        {selectedRun.status === 'draft' && (
                          <button onClick={() => run(() => approvePayrollRun(selectedRun.id))} disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 disabled:opacity-50">Approve</button>
                        )}
                        {selectedRun.status === 'approved' && (
                          <button onClick={() => run(() => markPayrollRunPaid(selectedRun.id))} disabled={isPending} className="h-8 px-3 rounded-lg text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 disabled:opacity-50">Mark run paid</button>
                        )}
                      </div>
                    )}
                  </div>
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-stone-100">
                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Employee</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Gross</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Deductions</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Net</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
                        <th className="px-4 py-3" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-50">
                      {selectedPayslips.map((p) => (
                        <tr key={p.id} className="hover:bg-stone-50">
                          <td className="px-4 py-3 text-sm text-stone-900">{p.userName}</td>
                          <td className="px-4 py-3 text-sm text-stone-600">{formatINR(p.grossPaise)}</td>
                          <td className="px-4 py-3 text-sm text-stone-600">{formatINR(p.totalDeductionsPaise)}</td>
                          <td className="px-4 py-3 text-sm text-stone-900 font-medium">{formatINR(p.netPayPaise)}</td>
                          <td className="px-4 py-3 text-sm text-stone-600 capitalize">{p.disbursementStatus}</td>
                          <td className="px-4 py-3 text-right">
                            {canDisburse && selectedRun.status === 'approved' && p.disbursementStatus === 'pending' && (
                              <button onClick={() => run(() => disbursePayslip(p.id))} disabled={isPending} className="h-7 px-3 rounded-lg text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 disabled:opacity-50 inline-flex items-center gap-1">
                                <Send className="h-3 w-3" /> Disburse
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {selectedPayslips.length === 0 && <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-stone-400">No payslips in this run.</td></tr>}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center text-sm text-stone-400">
                  Select a run to view payslips, or create one above.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
