import { requireUser } from '@/lib/auth'
import { ProfileForm } from './ProfileForm'

export default async function ProfileSettingsPage() {
  const user = await requireUser()
  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-8">
      <h2 className="font-semibold text-stone-900 mb-2">Profile</h2>
      <p className="text-stone-500 text-sm mb-6">Update your name and avatar</p>
      <ProfileForm user={{ name: user.name, email: user.email }} />
    </div>
  )
}
