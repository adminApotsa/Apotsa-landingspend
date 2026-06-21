'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Bell, LayoutGrid, Search } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@apotsa/auth/client'

interface AppTopbarProps {
  userName: string
  userEmail: string
  unreadCount: number
  otherApps?: { slug: string; name: string; href: string }[]
  hubUrl?: string
}

interface Notification {
  id: string
  title: string
  body: string
  link: string | null
  readAt: string | null
  createdAt: string
}

export function AppTopbar({ userName, userEmail, unreadCount: initialUnread, otherApps = [], hubUrl = '' }: AppTopbarProps) {
  const router = useRouter()
  const [notifOpen, setNotifOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unread, setUnread] = useState(initialUnread)
  const [loading, setLoading] = useState(false)

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    // Auth lives on the hub — send the user to the hub's sign-in (cross-origin).
    const hubUrl = process.env.NEXT_PUBLIC_HUB_URL || ''
    window.location.assign(`${hubUrl}/sign-in`)
  }

  async function loadNotifications() {
    setLoading(true)
    try {
      const res = await fetch('/api/notifications')
      const data = await res.json() as { items: Notification[]; unreadCount: number }
      setNotifications(data.items ?? [])
      setUnread(data.unreadCount ?? 0)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  // Live-ish unread count without trusting an unauthenticated Realtime channel:
  // Supabase Realtime's postgres_changes filter is not a security boundary
  // unless RLS is enabled on the table (it isn't here — see plan.md), so a
  // client could otherwise request another company's notifications by setting
  // its own filter. Polling the existing session-scoped API route instead
  // keeps every fetch authorized server-side, same as the initial page load.
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/notifications')
        const data = await res.json() as { items: Notification[]; unreadCount: number }
        setUnread(data.unreadCount ?? 0)
        if (notifOpen) setNotifications(data.items ?? [])
      } catch {
        // ignore — next poll will retry
      }
    }, 25_000)
    return () => clearInterval(interval)
  }, [notifOpen])

  async function markRead(id: string, link: string | null) {
    await fetch('/api/notifications/read', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
    setUnread(prev => Math.max(0, prev - 1))
    if (link) {
      setNotifOpen(false)
      router.push(link)
    }
  }

  return (
    <header className="h-16 bg-white border-b border-stone-100 flex items-center px-6 gap-4 sticky top-0 z-40">
      {/* Search */}
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search… (⌘K)"
            className="w-full h-9 pl-9 pr-3 border border-stone-200 rounded-lg text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-stone-50"
          />
        </div>
      </div>

      <div className="flex items-center gap-3 ml-auto">
        {/* App switcher */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="h-9 w-9 flex items-center justify-center rounded-lg hover:bg-stone-50 text-stone-600 hover:text-stone-900 transition-colors outline-none">
            <LayoutGrid className="h-4 w-4" />
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="w-60 bg-white rounded-xl border border-stone-200 shadow-lg p-2 outline-none z-50"
              align="start"
              sideOffset={8}
            >
              <p className="px-2 py-1.5 text-xs font-semibold text-stone-400 uppercase tracking-wide">Your apps</p>
              {otherApps.length === 0 ? (
                <p className="px-2 py-2 text-sm text-stone-400">No other apps yet</p>
              ) : (
                otherApps.map((app) => (
                  <a
                    key={app.slug}
                    href={app.href}
                    className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-stone-50 transition-colors text-sm text-stone-700"
                  >
                    <span className="h-7 w-7 rounded-lg bg-stone-100 flex items-center justify-center text-xs font-semibold text-stone-600 shrink-0">
                      {app.name[0]}
                    </span>
                    {app.name}
                  </a>
                ))
              )}
              <DropdownMenu.Separator className="my-1.5 h-px bg-stone-100" />
              <a
                href={`${hubUrl}/launcher`}
                className="flex items-center px-2 py-2 rounded-lg hover:bg-stone-50 transition-colors text-sm text-blue-600 font-medium"
              >
                All apps →
              </a>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        {/* Notifications */}
        <DropdownMenu.Root open={notifOpen} onOpenChange={open => { setNotifOpen(open); if (open) loadNotifications() }}>
          <DropdownMenu.Trigger className="relative h-9 w-9 flex items-center justify-center rounded-lg hover:bg-stone-50 text-stone-600 hover:text-stone-900 transition-colors outline-none">
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 h-4 min-w-4 px-1 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center leading-none">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="w-80 bg-white rounded-xl border border-stone-200 shadow-lg outline-none z-50"
              align="end"
              sideOffset={8}
            >
              <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                <p className="text-sm font-semibold text-stone-900">Notifications</p>
                {unread > 0 && <span className="text-xs text-stone-500">{unread} unread</span>}
              </div>

              {loading ? (
                <div className="p-8 text-center text-stone-400 text-sm">Loading…</div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-stone-400 text-sm">All caught up!</div>
              ) : (
                <div className="max-h-80 overflow-y-auto divide-y divide-stone-50">
                  {notifications.map(n => (
                    <button
                      key={n.id}
                      onClick={() => markRead(n.id, n.link)}
                      className={`w-full text-left px-4 py-3 hover:bg-stone-50 transition-colors ${!n.readAt ? 'bg-blue-50/50' : ''}`}
                    >
                      <div className="flex items-start gap-2">
                        {!n.readAt && <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-600 shrink-0" />}
                        <div className={!n.readAt ? '' : 'ml-4'}>
                          <p className="text-sm font-medium text-stone-900">{n.title}</p>
                          <p className="text-xs text-stone-500 mt-0.5 line-clamp-2">{n.body}</p>
                          <p className="text-xs text-stone-400 mt-1">
                            {new Date(n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        {/* User dropdown */}
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className="flex items-center gap-2.5 outline-none">
            <div className="h-8 w-8 rounded-full bg-stone-900 text-white flex items-center justify-center text-xs font-semibold">
              {initials || '?'}
            </div>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className="w-56 bg-white rounded-xl border border-stone-200 shadow-md p-1 outline-none z-50"
              align="end"
              sideOffset={8}
            >
              <div className="px-3 py-2.5 border-b border-stone-100 mb-1">
                <p className="text-sm font-medium text-stone-900 truncate">{userName}</p>
                <p className="text-xs text-stone-500 truncate">{userEmail}</p>
              </div>

              <DropdownMenu.Item asChild className="outline-none">
                <Link
                  href="/settings/profile"
                  className="flex items-center px-3 py-2 rounded-lg hover:bg-stone-50 transition-colors text-sm text-stone-700"
                >
                  Settings
                </Link>
              </DropdownMenu.Item>

              <DropdownMenu.Separator className="my-1 h-px bg-stone-100" />

              <DropdownMenu.Item
                onSelect={handleSignOut}
                className="flex items-center px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm text-red-600 cursor-pointer outline-none"
              >
                Sign out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
    </header>
  )
}
