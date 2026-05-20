'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { label: 'Profile', href: '/settings/profile', roles: null },
  { label: 'Company', href: '/settings/company', roles: ['admin'] },
  { label: 'Payment', href: '/settings/payment', roles: null },
  { label: 'Policy', href: '/settings/policy', roles: ['admin'] },
]

export function SettingsNav({ userRole }: { userRole: string }) {
  const pathname = usePathname()
  const visible = navItems.filter((item) => !item.roles || item.roles.includes(userRole))

  return (
    <nav className="w-44 shrink-0">
      <ul className="space-y-0.5">
        {visible.map((item) => {
          const isActive = pathname === item.href
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={`block px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-stone-100 text-stone-900 font-medium'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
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
