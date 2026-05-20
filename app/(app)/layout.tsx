import { requireUser } from '@/lib/auth'
import { AppSidebar } from '@/components/app/AppSidebar'
import { AppTopbar } from '@/components/app/AppTopbar'
import { getUnreadCount } from '@/lib/notifications'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const unreadCount = await getUnreadCount(user.id)

  return (
    <div className="flex h-screen overflow-hidden bg-stone-50">
      <AppSidebar userRole={user.role} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppTopbar userName={user.name} userEmail={user.email} unreadCount={unreadCount} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
