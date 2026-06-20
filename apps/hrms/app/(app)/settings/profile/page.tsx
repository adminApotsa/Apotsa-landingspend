import { requireUser } from '@apotsa/auth'
import { db, employeeProfiles } from '@apotsa/db'
import { eq } from 'drizzle-orm'
import { ProfileForm } from './ProfileForm'

export default async function ProfileSettingsPage() {
  const user = await requireUser()

  let profile = { personalEmail: '', personalPhone: '', emergencyContactName: '', emergencyContactPhone: '' }
  try {
    const [row] = await db
      .select({
        personalEmail: employeeProfiles.personalEmail,
        personalPhone: employeeProfiles.personalPhone,
        emergencyContactName: employeeProfiles.emergencyContactName,
        emergencyContactPhone: employeeProfiles.emergencyContactPhone,
      })
      .from(employeeProfiles)
      .where(eq(employeeProfiles.userId, user.id))
      .limit(1)
    if (row) {
      profile = {
        personalEmail: row.personalEmail ?? '',
        personalPhone: row.personalPhone ?? '',
        emergencyContactName: row.emergencyContactName ?? '',
        emergencyContactPhone: row.emergencyContactPhone ?? '',
      }
    }
  } catch {
    // DB not ready
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Profile</h2>
      <p className="text-stone-500 text-sm mb-6">Your work details and personal contact information</p>
      <ProfileForm name={user.name} email={user.email} profile={profile} />
    </div>
  )
}
