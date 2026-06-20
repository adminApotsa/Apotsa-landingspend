'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { updateEmployee, offboardEmployee } from '@/app/actions/people'

interface Option { id: string; name: string }

interface Employee {
  id: string
  name: string
  email: string
  role: string
  employeeCode: string | null
  employmentType: string | null
  employmentStatus: string | null
  dateOfJoining: string | null
  probationEndDate: string | null
  confirmationDate: string | null
  resignationDate: string | null
  lastWorkingDate: string | null
  personalEmail: string | null
  personalPhone: string | null
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  panNumber: string | null
  aadhaarNumber: string | null
  uan: string | null
  pfNumber: string | null
  esicNumber: string | null
  departmentId: string | null
  departmentName: string | null
  designationId: string | null
  designationName: string | null
  branchId: string | null
  branchName: string | null
  businessUnitId: string | null
  businessUnitName: string | null
  gradeId: string | null
  gradeName: string | null
  shiftId: string | null
  shiftName: string | null
  reportingManagerId: string | null
  reportingManagerName: string | null
}

function mask(value: string | null): string {
  if (!value) return '—'
  if (value.length <= 4) return '••••'
  return `••••${value.slice(-4)}`
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Admin', hr_admin: 'HR Admin', finance_manager: 'Finance Manager',
  department_head: 'Manager', employee: 'Employee',
}

export function ProfileClient({
  employee,
  canManage,
  departmentOptions,
  designationOptions,
  branchOptions,
  businessUnitOptions,
  gradeOptions,
  shiftOptions,
  managerOptions,
}: {
  employee: Employee
  canManage: boolean
  departmentOptions: Option[]
  designationOptions: Option[]
  branchOptions: Option[]
  businessUnitOptions: Option[]
  gradeOptions: Option[]
  shiftOptions: Option[]
  managerOptions: Option[]
}) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [offboarding, setOffboarding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSave(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await updateEmployee({
          userId: employee.id,
          departmentId: String(formData.get('departmentId') ?? '') || null,
          designationId: String(formData.get('designationId') ?? '') || null,
          branchId: String(formData.get('branchId') ?? '') || null,
          businessUnitId: String(formData.get('businessUnitId') ?? '') || null,
          gradeId: String(formData.get('gradeId') ?? '') || null,
          shiftId: String(formData.get('shiftId') ?? '') || null,
          reportingManagerId: String(formData.get('reportingManagerId') ?? '') || null,
          personalEmail: String(formData.get('personalEmail') ?? '') || null,
          personalPhone: String(formData.get('personalPhone') ?? '') || null,
          panNumber: String(formData.get('panNumber') ?? '') || null,
          aadhaarNumber: String(formData.get('aadhaarNumber') ?? '') || null,
          uan: String(formData.get('uan') ?? '') || null,
          pfNumber: String(formData.get('pfNumber') ?? '') || null,
          esicNumber: String(formData.get('esicNumber') ?? '') || null,
        })
        setEditing(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to save')
      }
    })
  }

  function handleOffboard(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        await offboardEmployee(employee.id, String(formData.get('lastWorkingDate') ?? ''))
        setOffboarding(false)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to offboard')
      }
    })
  }

  const fields = [
    ['Employee code', employee.employeeCode],
    ['Role', ROLE_LABELS[employee.role] ?? employee.role],
    ['Employment type', employee.employmentType?.replace('_', ' ') ?? '—'],
    ['Status', employee.employmentStatus ?? '—'],
    ['Department', employee.departmentName ?? '—'],
    ['Designation', employee.designationName ?? '—'],
    ['Branch', employee.branchName ?? '—'],
    ['Business unit', employee.businessUnitName ?? '—'],
    ['Grade', employee.gradeName ?? '—'],
    ['Shift', employee.shiftName ?? '—'],
    ['Reporting manager', employee.reportingManagerName ?? '—'],
    ['Date of joining', employee.dateOfJoining ?? '—'],
    ['Probation end', employee.probationEndDate ?? '—'],
    ['Confirmation date', employee.confirmationDate ?? '—'],
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">{employee.name}</h1>
          <p className="text-stone-500 mt-1 text-sm">{employee.email}</p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button onClick={() => setEditing((v) => !v)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">
              {editing ? 'Close' : 'Edit'}
            </button>
            {employee.employmentStatus === 'active' && (
              <button onClick={() => setOffboarding(true)} className="h-10 px-4 bg-white border border-red-200 text-red-700 text-sm font-medium rounded-lg hover:bg-red-50">
                Offboard
              </button>
            )}
          </div>
        )}
      </div>

      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      {offboarding && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 w-full max-w-sm shadow-xl">
            <h3 className="font-semibold text-stone-900 mb-4">Offboard {employee.name}</h3>
            <form action={handleOffboard} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Last working date</label>
                <input name="lastWorkingDate" type="date" required className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm" />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={isPending} className="h-10 px-4 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2">
                  {isPending && <Loader2 className="h-4 w-4 animate-spin" />} Confirm offboard
                </button>
                <button type="button" onClick={() => setOffboarding(false)} className="h-10 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editing ? (
        <form action={handleSave} className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <select name="departmentId" defaultValue={employee.departmentId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Department —</option>
              {departmentOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select name="designationId" defaultValue={employee.designationId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Designation —</option>
              {designationOptions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select name="branchId" defaultValue={employee.branchId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Branch —</option>
              {branchOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
            <select name="businessUnitId" defaultValue={employee.businessUnitId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Business unit —</option>
              {businessUnitOptions.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <select name="gradeId" defaultValue={employee.gradeId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Grade —</option>
              {gradeOptions.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <select name="shiftId" defaultValue={employee.shiftId ?? ''} className="h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
              <option value="">— Shift —</option>
              {shiftOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <select name="reportingManagerId" defaultValue={employee.reportingManagerId ?? ''} className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm bg-white">
            <option value="">— Reporting manager —</option>
            {managerOptions.filter((m) => m.id !== employee.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input name="personalEmail" defaultValue={employee.personalEmail ?? ''} placeholder="Personal email" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
            <input name="personalPhone" defaultValue={employee.personalPhone ?? ''} placeholder="Personal phone" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="panNumber" defaultValue={employee.panNumber ?? ''} placeholder="PAN number" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
            <input name="aadhaarNumber" defaultValue={employee.aadhaarNumber ?? ''} placeholder="Aadhaar number" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input name="uan" defaultValue={employee.uan ?? ''} placeholder="UAN" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
            <input name="pfNumber" defaultValue={employee.pfNumber ?? ''} placeholder="PF number" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
            <input name="esicNumber" defaultValue={employee.esicNumber ?? ''} placeholder="ESIC number" className="h-10 px-3 border border-stone-200 rounded-lg text-sm" />
          </div>
          <button type="submit" disabled={isPending} className="h-10 px-5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6">
            <h2 className="font-semibold text-stone-900 mb-4">Employment</h2>
            <dl className="space-y-2.5">
              {fields.map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <dt className="text-stone-500">{label}</dt>
                  <dd className="text-stone-900 font-medium">{value || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="bg-white rounded-2xl border border-stone-200 p-6">
            <h2 className="font-semibold text-stone-900 mb-4">Personal & statutory</h2>
            <dl className="space-y-2.5">
              {[
                ['Personal email', employee.personalEmail],
                ['Personal phone', employee.personalPhone],
                ['Emergency contact', employee.emergencyContactName],
                ['Emergency phone', employee.emergencyContactPhone],
                ['PAN', mask(employee.panNumber)],
                ['Aadhaar', mask(employee.aadhaarNumber)],
                ['UAN', employee.uan],
                ['PF number', employee.pfNumber],
                ['ESIC number', employee.esicNumber],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between text-sm">
                  <dt className="text-stone-500">{label}</dt>
                  <dd className="text-stone-900 font-medium">{value || '—'}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}
    </div>
  )
}
