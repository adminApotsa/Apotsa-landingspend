'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Plus, Loader2 } from 'lucide-react'
import {
  createLegalEntity, deleteLegalEntity,
  createBusinessUnit, deleteBusinessUnit,
  createBranch, deleteBranch,
  createLocation, deleteLocation,
  createShift, deleteShift,
  createGrade, deleteGrade,
  createDesignation, deleteDesignation,
} from '@/app/actions/org'

interface LegalEntity { id: string; name: string; gstin: string | null; pan: string | null }
interface BusinessUnit { id: string; name: string; code: string | null }
interface Branch { id: string; name: string; city: string | null; state: string | null }
interface Location { id: string; name: string; branchId: string | null; latitude: number; longitude: number; radiusMeters: number }
interface Shift { id: string; name: string; startTime: string; endTime: string; gracePeriodMinutes: number }
interface Grade { id: string; name: string; rank: number }
interface Designation { id: string; name: string; gradeId: string | null }

const TABS = ['Legal entities', 'Business units', 'Branches', 'Locations', 'Shifts', 'Grades', 'Designations'] as const

export function OrgClient({
  legalEntities, businessUnits, branches, locations, shifts, grades, designations,
}: {
  legalEntities: LegalEntity[]
  businessUnits: BusinessUnit[]
  branches: Branch[]
  locations: Location[]
  shifts: Shift[]
  grades: Grade[]
  designations: Designation[]
}) {
  const router = useRouter()
  const [tab, setTab] = useState<typeof TABS[number]>('Legal entities')
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function run(action: () => Promise<void>) {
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

  function Row({ children, onDelete }: { children: React.ReactNode; onDelete: () => void }) {
    return (
      <div className="flex items-center justify-between px-4 py-3 hover:bg-stone-50">
        <div className="text-sm text-stone-700">{children}</div>
        <button onClick={() => run(async () => onDelete())} disabled={isPending} className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex gap-1 mb-4 border-b border-stone-200 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px ${tab === t ? 'border-blue-600 text-blue-600' : 'border-transparent text-stone-500 hover:text-stone-700'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {tab === 'Legal entities' && (
          <>
            <form
              action={(fd) => run(() => createLegalEntity(String(fd.get('name')), String(fd.get('gstin') || ''), String(fd.get('pan') || '')))}
              className="flex gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
              <input name="gstin" placeholder="GSTIN (optional)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-40" />
              <input name="pan" placeholder="PAN (optional)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {legalEntities.map((e) => (
                <Row key={e.id} onDelete={() => deleteLegalEntity(e.id)}>{e.name} {e.gstin && <span className="text-stone-400">· {e.gstin}</span>}</Row>
              ))}
              {legalEntities.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No legal entities yet.</p>}
            </div>
          </>
        )}

        {tab === 'Business units' && (
          <>
            <form
              action={(fd) => run(() => createBusinessUnit(String(fd.get('name')), String(fd.get('code') || '')))}
              className="flex gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
              <input name="code" placeholder="Code (optional)" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {businessUnits.map((e) => (
                <Row key={e.id} onDelete={() => deleteBusinessUnit(e.id)}>{e.name} {e.code && <span className="text-stone-400">· {e.code}</span>}</Row>
              ))}
              {businessUnits.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No business units yet.</p>}
            </div>
          </>
        )}

        {tab === 'Branches' && (
          <>
            <form
              action={(fd) => run(() => createBranch(String(fd.get('name')), String(fd.get('city') || ''), String(fd.get('state') || '')))}
              className="flex gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
              <input name="city" placeholder="City" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <input name="state" placeholder="State" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {branches.map((e) => (
                <Row key={e.id} onDelete={() => deleteBranch(e.id)}>{e.name} {e.city && <span className="text-stone-400">· {e.city}{e.state ? `, ${e.state}` : ''}</span>}</Row>
              ))}
              {branches.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No branches yet.</p>}
            </div>
          </>
        )}

        {tab === 'Locations' && (
          <>
            <form
              action={(fd) => run(() => createLocation({
                name: String(fd.get('name')),
                branchId: String(fd.get('branchId') || '') || null,
                latitude: Number(fd.get('latitude')),
                longitude: Number(fd.get('longitude')),
                radiusMeters: Number(fd.get('radiusMeters')) || 150,
              }))}
              className="flex flex-wrap gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[120px]" />
              <select name="branchId" className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="">— Branch —</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <input name="latitude" type="number" step="any" required placeholder="Latitude" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-28" />
              <input name="longitude" type="number" step="any" required placeholder="Longitude" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-28" />
              <input name="radiusMeters" type="number" placeholder="Radius (m)" defaultValue={150} className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-28" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {locations.map((e) => (
                <Row key={e.id} onDelete={() => deleteLocation(e.id)}>{e.name} <span className="text-stone-400">· {e.latitude}, {e.longitude} · {e.radiusMeters}m</span></Row>
              ))}
              {locations.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No geofenced locations yet — needed for attendance clock-in.</p>}
            </div>
          </>
        )}

        {tab === 'Shifts' && (
          <>
            <form
              action={(fd) => run(() => createShift({
                name: String(fd.get('name')),
                startTime: String(fd.get('startTime')),
                endTime: String(fd.get('endTime')),
                gracePeriodMinutes: Number(fd.get('gracePeriodMinutes')) || 15,
              }))}
              className="flex flex-wrap gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1 min-w-[120px]" />
              <input name="startTime" type="time" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
              <input name="endTime" type="time" required className="h-9 px-3 border border-stone-200 rounded-lg text-sm" />
              <input name="gracePeriodMinutes" type="number" placeholder="Grace (min)" defaultValue={15} className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-32" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {shifts.map((e) => (
                <Row key={e.id} onDelete={() => deleteShift(e.id)}>{e.name} <span className="text-stone-400">· {e.startTime}–{e.endTime}</span></Row>
              ))}
              {shifts.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No shifts yet.</p>}
            </div>
          </>
        )}

        {tab === 'Grades' && (
          <>
            <form
              action={(fd) => run(() => createGrade(String(fd.get('name')), Number(fd.get('rank')) || 0))}
              className="flex gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
              <input name="rank" type="number" placeholder="Rank" className="h-9 px-3 border border-stone-200 rounded-lg text-sm w-24" />
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {grades.map((e) => (
                <Row key={e.id} onDelete={() => deleteGrade(e.id)}>{e.name} <span className="text-stone-400">· rank {e.rank}</span></Row>
              ))}
              {grades.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No grades yet.</p>}
            </div>
          </>
        )}

        {tab === 'Designations' && (
          <>
            <form
              action={(fd) => run(() => createDesignation(String(fd.get('name')), String(fd.get('gradeId') || '') || null))}
              className="flex gap-2 p-4 border-b border-stone-100"
            >
              <input name="name" required placeholder="Name" className="h-9 px-3 border border-stone-200 rounded-lg text-sm flex-1" />
              <select name="gradeId" className="h-9 px-3 border border-stone-200 rounded-lg text-sm bg-white">
                <option value="">— Grade —</option>
                {grades.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <button type="submit" disabled={isPending} className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-1">
                {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Add
              </button>
            </form>
            <div className="divide-y divide-stone-50">
              {designations.map((e) => (
                <Row key={e.id} onDelete={() => deleteDesignation(e.id)}>{e.name}</Row>
              ))}
              {designations.length === 0 && <p className="px-4 py-6 text-sm text-stone-400">No designations yet.</p>}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
