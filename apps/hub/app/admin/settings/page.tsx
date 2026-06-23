import { eq } from 'drizzle-orm'
import { requirePlatformStaff } from '@apotsa/auth'
import { db, platformSettings } from '@apotsa/db'
import { SettingsForm } from './SettingsForm'

export const dynamic = 'force-dynamic'

export default async function SettingsPage() {
  await requirePlatformStaff()
  const rows = await db.select().from(platformSettings).where(eq(platformSettings.id, 'default')).limit(1)
  const settings = rows[0] ?? { defaultCountry: 'India', defaultTimezone: 'Asia/Kolkata', defaultCurrency: 'INR' }

  return (
    <div className="max-w-xl mx-auto px-6 py-12">
      <h1 className="text-2xl font-semibold text-stone-900">Settings</h1>
      <p className="text-stone-600 mt-1 text-sm">
        Platform-wide defaults applied when creating a new client.
      </p>
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
        <SettingsForm settings={settings} />
      </div>
    </div>
  )
}
