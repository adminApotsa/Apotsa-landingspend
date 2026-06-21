import { requireProduct, listEntitledProducts } from '@apotsa/entitlements'
import { AppSidebar } from '@/components/app/AppSidebar'
import { AppTopbar } from '@/components/app/AppTopbar'
import { getUnreadCount } from '@/lib/notifications'
import { getModuleConfig } from '@/lib/module-config'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Gates every product page: requires a session AND an active 'hrms'
  // subscription, else redirects to the hub launcher.
  const user = await requireProduct('hrms')
  const unreadCount = await getUnreadCount(user.id)
  const moduleConfig = await getModuleConfig(user.companyId)
  const disabledHrefs = [
    ...(moduleConfig.helpdeskEnabled ? [] : ['/helpdesk']),
    ...(moduleConfig.recruitmentEnabled ? [] : ['/recruitment']),
  ]
  const otherApps = (await listEntitledProducts(user.companyId)).filter((p) => p.slug !== 'hrms')

  return (
    <div className="flex h-screen overflow-hidden bg-stone-50">
      <AppSidebar userRole={user.role} disabledHrefs={disabledHrefs} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AppTopbar userName={user.name} userEmail={user.email} unreadCount={unreadCount} otherApps={otherApps} hubUrl={process.env.NEXT_PUBLIC_HUB_URL ?? ''} />
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
