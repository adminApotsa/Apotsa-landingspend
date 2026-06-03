'use server'

import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { createClient } from '@apotsa/auth/server'
import { db, users } from '@apotsa/db'

export type ChangePwState = { error?: string }

// Used by staff-provisioned users to rotate their temp password. Runs entirely
// off the user's own session (not requireUser) so the must_change_password gate
// in requireUser doesn't loop. Clears the flag only after the password updates.
export async function changePassword(
  _prev: ChangePwState,
  formData: FormData,
): Promise<ChangePwState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    redirect('/sign-in')
  }

  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')
  if (password.length < 8) return { error: 'Password must be at least 8 characters.' }
  if (password !== confirm) return { error: 'Passwords do not match.' }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: error.message }

  await db
    .update(users)
    .set({ mustChangePassword: false, updatedAt: new Date() })
    .where(eq(users.supabaseUserId, user.id))

  redirect('/launcher')
}
