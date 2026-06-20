import { requireRole } from '@apotsa/auth'
import { getModuleConfig } from '@/lib/module-config'
import { ModulesForm } from './ModulesForm'

export default async function ModulesSettingsPage() {
  const user = await requireRole(['admin'])
  const config = await getModuleConfig(user.companyId)

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Modules</h2>
      <p className="text-stone-500 text-sm mb-6">Turn off optional HR modules your company doesn&apos;t use. Core modules (People, Attendance, Leave, Payroll, HR Operations) can&apos;t be disabled.</p>
      <ModulesForm config={config} />
    </div>
  )
}
