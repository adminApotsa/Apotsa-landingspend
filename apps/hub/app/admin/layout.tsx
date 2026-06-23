import { requirePlatformStaff } from '@apotsa/auth'
import { AdminSidebar } from './AdminSidebar'
import { SignOutButton } from '../launcher/SignOutButton'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requirePlatformStaff()

  return (
    <div className="min-h-screen flex bg-stone-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-stone-200 bg-white flex items-center justify-end px-6 gap-4">
          <span className="text-sm text-stone-500">{staff.email}</span>
          <SignOutButton />
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
