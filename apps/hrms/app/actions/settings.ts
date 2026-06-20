'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { db, companies, employeeProfiles, hrModuleConfig } from '@apotsa/db'
import { requireUser, requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'

export async function updateOwnProfile(input: { personalEmail?: string; personalPhone?: string; emergencyContactName?: string; emergencyContactPhone?: string }) {
  const actor = await requireUser()

  const [profile] = await db.select({ id: employeeProfiles.id }).from(employeeProfiles).where(eq(employeeProfiles.userId, actor.id)).limit(1)
  if (!profile) throw new Error('Employee profile not found')

  await db
    .update(employeeProfiles)
    .set({
      personalEmail: input.personalEmail?.trim() || null,
      personalPhone: input.personalPhone?.trim() || null,
      emergencyContactName: input.emergencyContactName?.trim() || null,
      emergencyContactPhone: input.emergencyContactPhone?.trim() || null,
      updatedAt: new Date(),
    })
    .where(eq(employeeProfiles.id, profile.id))

  revalidatePath('/settings/profile')
}

export async function updateCompanyProfile(name: string) {
  const actor = await requireRole(['admin'])
  if (!name.trim()) throw new Error('Company name is required')

  await db.update(companies).set({ name: name.trim(), updatedAt: new Date() }).where(eq(companies.id, actor.companyId))

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'company.update', entityType: 'company', entityId: actor.companyId })
  revalidatePath('/settings/company')
}

export async function updateModuleConfig(input: { helpdeskEnabled: boolean; recruitmentEnabled: boolean }) {
  const actor = await requireRole(['admin'])

  await db
    .insert(hrModuleConfig)
    .values({ companyId: actor.companyId, helpdeskEnabled: input.helpdeskEnabled, recruitmentEnabled: input.recruitmentEnabled, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: hrModuleConfig.companyId,
      set: { helpdeskEnabled: input.helpdeskEnabled, recruitmentEnabled: input.recruitmentEnabled, updatedAt: new Date() },
    })

  await logAudit({ companyId: actor.companyId, actorId: actor.id, action: 'module_config.update', entityType: 'hr_module_config', entityId: actor.companyId, metadata: input })
  revalidatePath('/settings/modules')
  revalidatePath('/dashboard')
}
