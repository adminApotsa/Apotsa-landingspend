import { requireUser } from '@apotsa/auth'
import { SettingsNav } from '@/components/app/SettingsNav'

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  return (
    <div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-8">Settings</h1>
      <div className="flex gap-8">
        <SettingsNav userRole={user.role} />
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  )
}
