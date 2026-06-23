'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV: { label: string; href: string | null }[] = [
  { label: 'Dashboard', href: '/admin' },
  { label: 'Clients', href: '/admin/customers' },
  { label: 'Super Admins', href: '/admin/staff' },
  { label: 'Plans & Billing', href: '/admin/billing' },
  { label: 'Usage Analytics', href: '/admin/analytics' },
  { label: 'System Logs', href: '/admin/audit' },
  { label: 'Support / Tickets', href: '/admin/tickets' },
  { label: 'Products', href: '/admin/products' },
  { label: 'Settings', href: '/admin/settings' },
]

export function AdminSidebar() {
  const pathname = usePathname()

  return (
    <nav className="w-60 shrink-0 border-r border-stone-200 bg-white px-4 py-6">
      <div className="px-2 text-base font-semibold tracking-tight text-stone-900 mb-6">
        Apotsa
      </div>
      <ul className="space-y-1">
        {NAV.map((item) => {
          const active = item.href != null && pathname === item.href
          if (!item.href) {
            return (
              <li
                key={item.label}
                className="flex items-center justify-between px-3 py-2 rounded-lg text-sm text-stone-400"
              >
                {item.label}
                <span className="text-[10px] font-medium uppercase tracking-wide bg-stone-100 text-stone-400 rounded-full px-2 py-0.5">
                  Soon
                </span>
              </li>
            )
          }
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${
                  active ? 'bg-blue-50 text-blue-700' : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
