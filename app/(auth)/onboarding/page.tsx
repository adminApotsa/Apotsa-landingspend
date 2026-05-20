'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { GSTIN_REGEX, PAN_REGEX } from '@/lib/utils'
import { createId } from '@paralleldrive/cuid2'

const TOTAL_STEPS = 4

interface Department {
  id: string
  name: string
  budget: string
}

interface Invite {
  email: string
  role: string
  departmentId: string
}

interface InviteBanner {
  variant: 'success' | 'warning' | 'error'
  message: string
}

function createDepartmentRow(): Department {
  return { id: createId(), name: '', budget: '' }
}

function inviteNeedsDepartment(role: string) {
  return role === 'employee' || role === 'department_head'
}

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Step 1 — Company
  const [companyName, setCompanyName] = useState('')
  const [gstin, setGstin] = useState('')
  const [pan, setPan] = useState('')
  const [gstinError, setGstinError] = useState('')
  const [panError, setPanError] = useState('')

  // Step 2 — Departments
  const [departments, setDepartments] = useState<Department[]>([
    { id: createId(), name: 'Engineering', budget: '' },
    { id: createId(), name: 'Sales', budget: '' },
    { id: createId(), name: 'Marketing', budget: '' },
    { id: createId(), name: 'Operations', budget: '' },
    { id: createId(), name: 'Other', budget: '' },
  ])

  // Step 3 — Team invites
  const [invites, setInvites] = useState<Invite[]>([{ email: '', role: 'employee', departmentId: '' }])

  // Step 4 — Policy
  const [autoApprove, setAutoApprove] = useState('5000')
  const [l1Threshold, setL1Threshold] = useState('10000')

  const [inviteBanner, setInviteBanner] = useState<InviteBanner | null>(null)

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current)
    }
  }, [])

  function validateStep1() {
    let valid = true
    if (gstin && !GSTIN_REGEX.test(gstin)) {
      setGstinError('Invalid GSTIN format')
      valid = false
    } else {
      setGstinError('')
    }
    if (pan && !PAN_REGEX.test(pan)) {
      setPanError('Invalid PAN format')
      valid = false
    } else {
      setPanError('')
    }
    return valid
  }

  function next() {
    if (step === 1 && !validateStep1()) return
    setStep((s) => Math.min(s + 1, TOTAL_STEPS))
  }

  function back() {
    setStep((s) => Math.max(s - 1, 1))
  }

  function showInviteBanner(nextBanner: InviteBanner) {
    setInviteBanner(nextBanner)
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current)
    bannerTimerRef.current = setTimeout(() => setInviteBanner(null), 5000)
  }

  async function handleComplete() {
    setLoading(true)
    setInviteBanner(null)
    try {
      const filteredInvites = invites.filter((i) => i.email.trim())
      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          company: { name: companyName, gstin, pan },
          departments: departments.filter((d) => d.name.trim()),
          invites: filteredInvites,
          policy: {
            autoApproveBelow: parseInt(autoApprove) * 100,
            l1ThresholdBelow: parseInt(l1Threshold) * 100,
          },
        }),
      })
      if (res.ok) {
        const data = await res.json() as { ok: boolean; invitesSent?: number; invitesFailed?: number }
        const sent = data.invitesSent ?? 0
        const failed = data.invitesFailed ?? 0

        if (filteredInvites.length > 0) {
          if (failed === 0) {
            showInviteBanner({ variant: 'success', message: `Sent ${sent} invite${sent !== 1 ? 's' : ''} successfully` })
          } else if (sent > 0) {
            showInviteBanner({ variant: 'warning', message: `Sent ${sent} invite${sent !== 1 ? 's' : ''}, ${failed} failed — resend from People page` })
          } else {
            showInviteBanner({ variant: 'error', message: 'All invites failed. Check your email settings.' })
          }
        }

        if (filteredInvites.length > 0) {
          window.setTimeout(() => router.push('/dashboard'), 5000)
        } else {
          router.push('/dashboard')
        }
      }
    } finally {
      setLoading(false)
    }
  }

  const slideVariants = {
    enter: { x: 40, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -40, opacity: 0 },
  }

  return (
    <div className="w-full max-w-lg">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-stone-900">Set up your workspace</span>
          <span className="text-sm text-stone-500">Step {step} of {TOTAL_STEPS}</span>
        </div>
        <div className="h-1.5 bg-stone-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 rounded-full transition-all duration-300"
            style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 p-8 shadow-sm overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <Step1
                companyName={companyName}
                setCompanyName={setCompanyName}
                gstin={gstin}
                setGstin={setGstin}
                gstinError={gstinError}
                pan={pan}
                setPan={setPan}
                panError={panError}
              />
            )}
            {step === 2 && (
              <Step2
                departments={departments}
                setDepartments={setDepartments}
              />
            )}
            {step === 3 && (
              <Step3 invites={invites} setInvites={setInvites} departments={departments} />
            )}
            {step === 4 && (
              <Step4
                autoApprove={autoApprove}
                setAutoApprove={setAutoApprove}
                l1Threshold={l1Threshold}
                setL1Threshold={setL1Threshold}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {inviteBanner && (
        <div className={`mt-4 flex items-start justify-between gap-4 px-4 py-3 rounded-xl text-sm font-medium border ${
          inviteBanner.variant === 'success'
            ? 'bg-green-50 text-green-700 border-green-100'
            : inviteBanner.variant === 'warning'
            ? 'bg-amber-50 text-amber-700 border-amber-100'
            : 'bg-red-50 text-red-700 border-red-100'
        }`}>
          <p>{inviteBanner.message}</p>
          <button
            type="button"
            onClick={() => setInviteBanner(null)}
            className="text-xs font-semibold uppercase tracking-wide text-inherit opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="mt-6 flex items-center justify-between">
        {step > 1 ? (
          <button onClick={back} className="text-sm text-stone-600 hover:text-stone-900 font-medium">
            ← Back
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3">
          {step === 3 && (
            <button onClick={next} className="text-sm text-stone-500 hover:text-stone-700">
              Skip
            </button>
          )}
          {step < TOTAL_STEPS ? (
            <button
              onClick={next}
              className="h-10 px-6 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Continue →
            </button>
          ) : (
            <button
              onClick={handleComplete}
              disabled={loading}
              className="h-10 px-6 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60"
            >
              {loading ? 'Setting up…' : 'Complete setup →'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function Step1({
  companyName, setCompanyName,
  gstin, setGstin, gstinError,
  pan, setPan, panError,
}: {
  companyName: string; setCompanyName: (v: string) => void
  gstin: string; setGstin: (v: string) => void; gstinError: string
  pan: string; setPan: (v: string) => void; panError: string
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-stone-900">Company details</h2>
        <p className="text-stone-600 mt-1 text-sm">Used for invoice matching and reports</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Company name</label>
        <input
          type="text"
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Acme Pvt Ltd"
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">GSTIN <span className="text-stone-400 font-normal">(optional)</span></label>
        <input
          type="text"
          value={gstin}
          onChange={(e) => setGstin(e.target.value.toUpperCase())}
          placeholder="22AAAAA0000A1Z5"
          maxLength={15}
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {gstinError && <p className="text-xs text-red-600 mt-1">{gstinError}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">PAN <span className="text-stone-400 font-normal">(optional)</span></label>
        <input
          type="text"
          value={pan}
          onChange={(e) => setPan(e.target.value.toUpperCase())}
          placeholder="AAAAA0000A"
          maxLength={10}
          className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {panError && <p className="text-xs text-red-600 mt-1">{panError}</p>}
      </div>
    </div>
  )
}

function Step2({ departments, setDepartments }: { departments: Department[]; setDepartments: (d: Department[]) => void }) {
  function update(i: number, field: keyof Department, value: string) {
    const updated = [...departments]
    updated[i] = { ...updated[i], [field]: value }
    setDepartments(updated)
  }

  function addRow() {
    setDepartments([...departments, createDepartmentRow()])
  }

  function removeRow(i: number) {
    setDepartments(departments.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-stone-900">Departments</h2>
        <p className="text-stone-600 mt-1 text-sm">Set monthly budgets per department</p>
      </div>
      <div className="space-y-2">
        {departments.map((dept, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="text"
              value={dept.name}
              onChange={(e) => update(i, 'name', e.target.value)}
              placeholder="Department name"
              className="flex-1 h-9 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="relative w-36">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">₹</span>
              <input
                type="number"
                value={dept.budget}
                onChange={(e) => update(i, 'budget', e.target.value)}
                placeholder="Budget"
                className="w-full h-9 pl-7 pr-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              onClick={() => removeRow(i)}
              className="text-stone-400 hover:text-stone-600 text-lg leading-none shrink-0"
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <button onClick={addRow} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
        + Add department
      </button>
    </div>
  )
}

function Step3({ invites, setInvites, departments }: { invites: Invite[]; setInvites: (v: Invite[]) => void; departments: Department[] }) {
  function update(i: number, field: keyof Invite, value: string) {
    const updated = [...invites]
    updated[i] = { ...updated[i], [field]: value }
    if (field === 'role' && !inviteNeedsDepartment(value)) {
      updated[i].departmentId = ''
    }
    setInvites(updated)
  }

  function addRow() {
    setInvites([...invites, { email: '', role: 'employee', departmentId: '' }])
  }

  function removeRow(i: number) {
    setInvites(invites.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-stone-900">Invite your team</h2>
        <p className="text-stone-600 mt-1 text-sm">You can always add more people later</p>
      </div>
      <div className="space-y-2">
        {invites.map((inv, i) => (
          <div key={i} className="space-y-2 rounded-xl border border-stone-200 p-3">
            <div className="flex items-center gap-2">
              <input
                type="email"
                value={inv.email}
                onChange={(e) => update(i, 'email', e.target.value)}
                placeholder="colleague@company.com"
                className="flex-1 h-9 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={inv.role}
                onChange={(e) => update(i, 'role', e.target.value)}
                className="h-9 px-2 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="employee">Employee</option>
                <option value="department_head">Manager</option>
                <option value="finance_manager">Finance</option>
                <option value="admin">Admin</option>
              </select>
              <button onClick={() => removeRow(i)} className="text-stone-400 hover:text-stone-600 text-lg leading-none shrink-0">
                ×
              </button>
            </div>
            {inviteNeedsDepartment(inv.role) && (
              <select
                value={inv.departmentId}
                onChange={(e) => update(i, 'departmentId', e.target.value)}
                className="w-full h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Department (optional)</option>
                {departments.filter((dept) => dept.name.trim()).map((dept) => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
      <button onClick={addRow} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
        + Add person
      </button>
    </div>
  )
}

function Step4({
  autoApprove, setAutoApprove,
  l1Threshold, setL1Threshold,
}: {
  autoApprove: string; setAutoApprove: (v: string) => void
  l1Threshold: string; setL1Threshold: (v: string) => void
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-stone-900">Approval policy</h2>
        <p className="text-stone-600 mt-1 text-sm">Set thresholds for automatic approvals</p>
      </div>

      <div className="space-y-4">
        <div className="p-4 bg-green-50 border border-green-100 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-stone-900">Auto-approve below</div>
              <div className="text-xs text-stone-500 mt-0.5">Expenses under this amount are approved instantly</div>
            </div>
            <div className="relative w-28">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">₹</span>
              <input
                type="number"
                value={autoApprove}
                onChange={(e) => setAutoApprove(e.target.value)}
                className="w-full h-9 pl-7 pr-3 border border-stone-200 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-amber-50 border border-amber-100 rounded-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-stone-900">Manager review up to</div>
              <div className="text-xs text-stone-500 mt-0.5">Expenses above auto-approve go to department manager</div>
            </div>
            <div className="relative w-28">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">₹</span>
              <input
                type="number"
                value={l1Threshold}
                onChange={(e) => setL1Threshold(e.target.value)}
                className="w-full h-9 pl-7 pr-3 border border-stone-200 rounded-lg text-sm text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
          <div className="text-sm font-medium text-stone-900">Finance review</div>
          <div className="text-xs text-stone-500 mt-0.5">All expenses above ₹{parseInt(l1Threshold || '0').toLocaleString('en-IN')} go to finance</div>
        </div>
      </div>
    </div>
  )
}
