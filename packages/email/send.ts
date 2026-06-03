import type { ReactElement } from 'react'
import { resend } from './client'
import { InviteEmail } from './templates/InviteEmail'

interface SendEmailInput {
  to: string
  subject: string
  react: ReactElement
}

/**
 * Core fire-and-forget email sender.
 * Returns true if sent successfully, false on any error.
 * Never throws — a failed email must never crash a Server Action.
 */
export async function sendEmail(input: SendEmailInput): Promise<boolean> {
  if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY.startsWith('re_placeholder')) {
    console.log(`[email] SKIP (no API key): "${input.subject}" → ${input.to}`)
    return false
  }

  const from = process.env.RESEND_FROM_EMAIL ?? 'APOTSA <onboarding@resend.dev>'

  try {
    const { error } = await resend.emails.send({
      from,
      to: [input.to],
      subject: input.subject,
      react: input.react,
    })

    if (error) {
      console.error('[email] Resend error:', error)
      return false
    }

    return true
  } catch (err) {
    console.error('[email] Failed to send:', err)
    return false
  }
}

/**
 * Send an invitation email to a new team member.
 * Returns true if the email was delivered to Resend successfully.
 */
export async function sendInviteEmail({
  to,
  companyName,
  inviterName,
  role,
  inviteUrl,
}: {
  to: string
  companyName: string
  inviterName: string
  role: string
  inviteUrl: string
}): Promise<boolean> {
  return sendEmail({
    to,
    subject: `${inviterName} invited you to join ${companyName} on APOTSA`,
    react: InviteEmail({ companyName, inviterName, role, inviteUrl }),
  })
}
