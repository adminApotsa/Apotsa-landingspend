import type { Metadata } from 'next'
import { requireProduct } from '@apotsa/entitlements'

export const metadata: Metadata = { title: 'Dashboard | APOTSA People' }

export default async function DashboardPage() {
  const user = await requireProduct('hrms')

  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900">Welcome, {user.name.split(' ')[0]}</h1>
      <p className="text-stone-500 mt-1 text-sm">Your HR workspace for {user.company?.name ?? 'your company'}.</p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Employees', value: '—' },
          { label: 'On leave today', value: '—' },
          { label: 'Pending approvals', value: '—' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white border border-stone-200 rounded-2xl p-5">
            <p className="text-stone-500 text-sm">{stat.label}</p>
            <p className="text-2xl font-semibold text-stone-900 mt-1 tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
