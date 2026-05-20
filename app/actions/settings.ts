'use server'

import { revalidatePath } from 'next/cache'
import { db } from '@/lib/db'
import { users, companies, policies } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { requireUser, requireRole } from '@/lib/auth'
import { GSTIN_REGEX, PAN_REGEX } from '@/lib/utils'

export async function saveProfile(formData: FormData) {
  const user = await requireUser()
  const name = String(formData.get('name') ?? '').trim()

  if (!name) throw new Error('Name is required')

  await db
    .update(users)
    .set({ name, updatedAt: new Date() })
    .where(eq(users.id, user.id))

  revalidatePath('/settings/profile')
}

export async function saveCompany(formData: FormData) {
  const user = await requireRole(['admin'])
  const name = String(formData.get('name') ?? '').trim()
  const gstin = String(formData.get('gstin') ?? '').trim().toUpperCase() || null
  const pan = String(formData.get('pan') ?? '').trim().toUpperCase() || null

  if (!name) throw new Error('Company name is required')
  if (gstin && !GSTIN_REGEX.test(gstin)) throw new Error('Invalid GSTIN format')
  if (pan && !PAN_REGEX.test(pan)) throw new Error('Invalid PAN format')

  await db
    .update(companies)
    .set({ name, gstin, pan, updatedAt: new Date() })
    .where(eq(companies.id, user.companyId))

  revalidatePath('/settings/company')
}

export async function savePaymentDetails(formData: FormData) {
  const user = await requireUser()
  const upiId = String(formData.get('upiId') ?? '').trim() || null
  const bankAccountNumber = String(formData.get('bankAccountNumber') ?? '').trim() || null
  const bankIfsc = String(formData.get('bankIfsc') ?? '').trim().toUpperCase() || null
  const accountHolderName = String(formData.get('accountHolderName') ?? '').trim() || null

  if (!upiId && !bankAccountNumber) {
    throw new Error('Please provide UPI ID or bank account details')
  }

  if (bankAccountNumber && (!bankIfsc || !accountHolderName)) {
    throw new Error('IFSC and account holder name are required for bank account')
  }

  await db
    .update(users)
    .set({
      upiId: upiId || null,
      bankAccountNumber: bankAccountNumber || null,
      bankIfsc: bankIfsc || null,
      accountHolderName: accountHolderName || null,
      cashfreeBeneId: null, // Reset so it gets recreated with new details
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id))

  revalidatePath('/settings/payment')
}

export async function savePolicy(formData: FormData) {
  const user = await requireRole(['admin'])
  const autoApproveRaw = String(formData.get('autoApprove') ?? '5000')
  const l1ThresholdRaw = String(formData.get('l1Threshold') ?? '10000')

  const autoApproveLimitPaise = Math.round(parseFloat(autoApproveRaw) * 100)
  const l1ThresholdPaise = Math.round(parseFloat(l1ThresholdRaw) * 100)

  if (isNaN(autoApproveLimitPaise) || autoApproveLimitPaise < 0) throw new Error('Invalid auto-approve limit')
  if (isNaN(l1ThresholdPaise) || l1ThresholdPaise < autoApproveLimitPaise) {
    throw new Error('L1 threshold must be greater than auto-approve limit')
  }

  await db
    .update(policies)
    .set({ autoApproveLimitPaise, l1ThresholdPaise, updatedAt: new Date() })
    .where(eq(policies.companyId, user.companyId))

  revalidatePath('/settings/policy')
}
