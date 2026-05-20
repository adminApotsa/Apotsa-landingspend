'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home, Receipt, CheckCircle, CreditCard, FileText,
  Users, Building, Settings
} from 'lucide-react'

interface NavItem {
  label: string
  href: string
  icon: React.ElementType
  badge?: string
  roles?: string[]
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: Home },
    ],
  },
  {
    title: 'Spend',
    items: [
      { label: 'Expenses', href: '/expenses', icon: Receipt },
      { label: 'Approvals', href: '/approvals', icon: CheckCircle, roles: ['admin', 'finance_manager', 'department_head'] },
      { label: 'Reimbursements', href: '/reimbursements', icon: CreditCard },
      { label: 'Cards', href: '/cards', icon: CreditCard, badge: 'Soon' },
    ],
  },
  {
    title: 'Compliance',
    items: [
      { label: 'GST', href: '/gst', icon: FileText, roles: ['admin', 'finance_manager', 'department_head'] },
    ],
  },
  {
    title: 'Manage',
    items: [
      { label: 'People', href: '/people', icon: Users, roles: ['admin'] },
      { label: 'Departments', href: '/departments', icon: Building, roles: ['admin'] },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
]

interface AppSidebarProps {
  userRole: string
}

export function AppSidebar({ userRole }: AppSidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-stone-100 flex flex-col h-screen sticky top-0 overflow-y-auto">
      <div className="h-16 flex items-center px-5 border-b border-stone-100 shrink-0">
        <Link href="/dashboard" className="text-base font-semibold tracking-tight text-stone-900">
          APOTSA
        </Link>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-6">
        {navGroups.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.roles || item.roles.includes(userRole)
          )
          if (visibleItems.length === 0) return null

          return (
            <div key={group.title}>
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide px-2 mb-1">
                {group.title}
              </p>
              <ul className="space-y-0.5">
                {visibleItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={`flex items-center gap-3 px-2 py-2 rounded-lg text-sm transition-colors relative ${
                          isActive
                            ? 'bg-stone-100 text-stone-900 font-medium'
                            : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-blue-600 rounded-r-full -ml-3" />
                        )}
                        <Icon className="h-4 w-4 shrink-0" />
                        {item.label}
                        {item.badge && (
                          <span className="ml-auto text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
