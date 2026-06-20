'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { UserPlus, Loader2, Upload, Search } from 'lucide-react'
import { createEmployee, bulkImportEmployees } from '@/app/actions/people'

interface Employee {
  id: string
  name: string
  email: string
  role: string
  employeeCode: string | null
  employmentType: string | null
  employmentStatus: string | null
  departmentName: string | null
  designationName: string | null
  branchName: string | null
  dateOfJoining: string | null
}

interface Option {
  id: string
  name: string
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin',
  hr_admin: 'HR Admin',
  finance_manager: 'Finance Manager',
  department_head: 'Manager',
  employee: 'Employee',
}

const ROLES = ['employee', 'department_head', 'finance_manager', 'hr_admin', 'admin']
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'intern']
const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  on_leave: 'On leave',
  resigned: 'Resigned',
  terminated: 'Terminated',
}

export function PeopleClient({
  employees,
  total,
  page,
  pageSize,
  query,
  departmentFilter,
  statusFilter,
  canManage,
  departmentOptions,
  designationOptions,
  branchOptions,
  managerOptions,
}: {
  employees: Employee[]
  total: number
  page: number
  pageSize: number
  query: string
  departmentFilter: string
  statusFilter: string
  canManage: boolean
  departmentOptions: Option[]
  designationOptions: Option[]
  branchOptions: Option[]
  managerOptions: Option[]
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [showAdd, setShowAdd] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tempCreds, setTempCreds] = useState<{ email: string; tempPassword: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importResults, setImportResults] = useState<{ row: number; email: string; ok: boolean; error?: string }[] | null>(null)

  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  function pushFilters(next: Partial<{ q: string; department: string; status: string; page: number }>) {
    const params = new URLSearchParams()
    const q = next.q ?? query
    const department = next.department ?? departmentFilter
    const status = next.status ?? statusFilter
    const nextPage = next.page ?? 1
    if (q) params.set('q', q)
    if (department) params.set('department', department)
    if (status) params.set('status', status)
    if (nextPage > 1) params.set('page', String(nextPage))
    router.push(`${pathname}?${params.toString()}`)
  }

  function handleAdd(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        const result = await createEmployee({
          name: String(formData.get('name') ?? ''),
          email: String(formData.get('email') ?? ''),
          employeeCode: String(formData.get('employeeCode') ?? ''),
          role: String(formData.get('role') ?? 'employee') as 'employee' | 'department_head' | 'finance_manager' | 'hr_admin' | 'admin',
          employmentType: String(formData.get('employmentType') ?? 'full_time') as 'full_time' | 'part_time' | 'contract' | 'intern',
          dateOfJoining: String(formData.get('dateOfJoining') ?? ''),
          departmentId: String(formData.get('departmentId') ?? '') || null,
          designationId: String(formData.get('designationId') ?? '') || null,
          branchId: String(formData.get('branchId') ?? '') || null,
          reportingManagerId: String(formData.get('reportingManagerId') ?? '') || null,
        })
        setTempCreds(result)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to add employee')
      }
    })
  }

  function parseCsv(text: string): Record<string, string>[] {
    const lines = text.trim().split(/\r?\n/)
    if (lines.length < 2) return []
    const headers = lines[0].split(',').map((h) => h.trim())
    return lines.slice(1).map((line) => {
      const cells = line.split(',').map((c) => c.trim())
      const row: Record<string, string> = {}
      headers.forEach((h, i) => { row[h] = cells[i] ?? '' })
      return row
    })
  }

  function handleCsvFile(file: File) {
    setError(null)
    setImportResults(null)
    startTransition(async () => {
      try {
        const text = await file.text()
        const rows = parseCsv(text)
        if (rows.length === 0) throw new Error('CSV has no data rows')
        const results = await bulkImportEmployees(rows)
        setImportResults(results)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to import CSV')
      }
    })
  }

  return (
    <>
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-lg shadow-xl max-h-[90vh] overflow-y-auto">
            <h3 className="font-semibold text-stone-900 mb-5">Add employee</h3>

            {tempCreds ? (
              <div>
                <p className="text-sm text-stone-600 mb-3">Account created. Share these credentials once — the employee must change the password on first login.</p>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-sm font-mono text-stone-700 space-y-1">
                  <p>Email: {tempCreds.email}</p>
                  <p>Temp password: {tempCreds.tempPassword}</p>
                </div>
                <button
                  onClick={() => { setShowAdd(false); setTempCreds(null) }}
                  className="mt-4 w-full h-10 bg-stone-900 text-white text-sm font-medium rounded-lg hover:bg-stone-800"
                >
                  Done
                </button>
              </div>
            ) : (
              <form
                action={(formData) => handleAdd(formData)}
                className="space-y-4"
              >
                {error && <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</div>}
                <div className="grid grid-cols-2 gap-3">
                  <input name="name" required placeholder="Full name" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                  <input name="email" type="email" required placeholder="Email" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input name="employeeCode" required placeholder="Employee code" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                  <input name="dateOfJoining" type="date" required className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select name="role" defaultValue="employee" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                  <select name="employmentType" defaultValue="full_time" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select name="departmentId" defaultValue="" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    <option value="">— Department —</option>
                    {departmentOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                  <select name="designationId" defaultValue="" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    <option value="">— Designation —</option>
                    {designationOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select name="branchId" defaultValue="" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    <option value="">— Branch —</option>
                    {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                  <select name="reportingManagerId" defaultValue="" className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                    <option value="">— Reporting manager —</option>
                    {managerOptions.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={isPending}
                    className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => { setShowAdd(false); setError(null) }}
                    className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            defaultValue={query}
            placeholder="Search name, email, code…"
            onKeyDown={(e) => { if (e.key === 'Enter') pushFilters({ q: (e.target as HTMLInputElement).value }) }}
            className="w-full h-10 pl-9 pr-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          defaultValue={departmentFilter}
          onChange={(e) => pushFilters({ department: e.target.value })}
          className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white"
        >
          <option value="">All departments</option>
          {departmentOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <select
          defaultValue={statusFilter}
          onChange={(e) => pushFilters({ status: e.target.value })}
          className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white"
        >
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>

        {canManage && (
          <div className="ml-auto flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleCsvFile(f) }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isPending}
              className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50 flex items-center gap-2 disabled:opacity-50"
            >
              <Upload className="h-4 w-4" /> Import CSV
            </button>
            <button
              onClick={() => setShowAdd(true)}
              className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <UserPlus className="h-4 w-4" /> Add employee
            </button>
          </div>
        )}
      </div>

      {error && !showAdd && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {importResults && (
        <div className="mb-4 bg-white border border-stone-200 rounded-xl px-4 py-3 text-sm">
          <p className="font-medium text-stone-900 mb-1">
            Import complete: {importResults.filter((r) => r.ok).length} created, {importResults.filter((r) => !r.ok).length} failed
          </p>
          {importResults.filter((r) => !r.ok).map((r) => (
            <p key={r.row} className="text-red-600 text-xs">Row {r.row} ({r.email || '—'}): {r.error}</p>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-stone-100">
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Name</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Code</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Department</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Designation</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {employees.map((e) => (
              <tr key={e.id} className="hover:bg-stone-50">
                <td className="px-4 py-3">
                  <Link href={`/people/${e.id}`} className="text-sm font-medium text-stone-900 hover:text-blue-600">{e.name}</Link>
                  <p className="text-xs text-stone-400">{e.email}</p>
                </td>
                <td className="px-4 py-3 text-sm text-stone-600">{e.employeeCode ?? '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{e.departmentName ?? '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{e.designationName ?? '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-600">{e.employmentStatus ? STATUS_LABELS[e.employmentStatus] : '—'}</td>
                <td className="px-4 py-3 text-sm text-stone-500">
                  {e.dateOfJoining ? new Date(e.dateOfJoining).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
                </td>
              </tr>
            ))}
            {employees.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-stone-400">No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm text-stone-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => pushFilters({ page: page - 1 })}
              className="h-8 px-3 rounded-lg border border-stone-200 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => pushFilters({ page: page + 1 })}
              className="h-8 px-3 rounded-lg border border-stone-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </>
  )
}
