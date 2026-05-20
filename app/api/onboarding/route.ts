import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { users, companies, departments, policies, invites } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { randomBytes } from 'crypto'
import { sendInviteEmail } from '@/lib/email/send'

interface InviteInput {
  email: string
  role: 'employee' | 'department_head' | 'finance_manager' | 'admin'
  departmentId?: string | null
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const {
    company: companyData,
    departments: deptData,
    invites: inviteData,
    policy: policyData,
  } = body as {
    company: { name?: string; gstin?: string; pan?: string }
    departments: Array<{ id?: string; name: string; budget: string }>
    invites: InviteInput[]
    policy: { autoApproveBelow: number; l1ThresholdBelow: number }
  }

  const [existing] = await db
    .select()
    .from(users)
    .where(eq(users.supabaseUserId, user.id))
    .limit(1)

  if (!existing) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const dbUser = existing

  // ── 1. Update company ─────────────────────────────────────────────────────
  if (companyData.name || companyData.gstin || companyData.pan) {
    await db
      .update(companies)
      .set({
        name: companyData.name || undefined,
        gstin: companyData.gstin || undefined,
        pan: companyData.pan || undefined,
        updatedAt: new Date(),
      })
      .where(eq(companies.id, dbUser.companyId))
  }

  // Fetch company name for invite emails
  const [company] = await db
    .select({ name: companies.name })
    .from(companies)
    .where(eq(companies.id, dbUser.companyId))
    .limit(1)

  const companyName = company?.name ?? 'Your company'

  // ── 2. Insert departments ─────────────────────────────────────────────────
  if (deptData?.length) {
    for (const dept of deptData) {
      if (!dept.name.trim()) continue
      await db.insert(departments).values({
        id: dept.id ?? createId(),
        companyId: dbUser.companyId,
        name: dept.name.trim(),
        monthlyBudgetPaise: dept.budget ? Math.round(parseFloat(dept.budget) * 100) : 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
    }
  }

  // ── 3. Insert policy ──────────────────────────────────────────────────────
  if (policyData) {
    await db.insert(policies).values({
      id: createId(),
      companyId: dbUser.companyId,
      autoApproveLimitPaise: policyData.autoApproveBelow,
      l1ThresholdPaise: policyData.l1ThresholdBelow,
      createdAt: new Date(),
      updatedAt: new Date(),
    })
  }

  // ── 4. Process invites ────────────────────────────────────────────────────
  let invitesSent = 0
  let invitesFailed = 0

  if (inviteData?.length) {
    const validRoles = ['employee', 'department_head', 'finance_manager', 'admin']

    for (const inv of inviteData) {
      if (!inv.email?.trim()) continue
      if (!validRoles.includes(inv.role)) continue

      const token = randomBytes(32).toString('hex')
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invite/${token}`

      try {
        // Insert invite row
        await db.insert(invites).values({
          id: createId(),
          companyId: dbUser.companyId,
          email: inv.email.trim().toLowerCase(),
          role: inv.role,
          departmentId: inv.departmentId?.trim() || null,
          invitedById: dbUser.id,
          token,
          expiresAt,
          createdAt: new Date(),
        })

        // Send invite email
        const emailSent = await sendInviteEmail({
          to: inv.email.trim().toLowerCase(),
          companyName,
          inviterName: dbUser.name,
          role: inv.role,
          inviteUrl,
        })

        if (emailSent) {
          invitesSent++
        } else {
          // Row is saved; only email delivery failed
          invitesFailed++
        }
      } catch (err) {
        console.error('[onboarding] Failed to create invite for', inv.email, err)
        invitesFailed++
      }
    }
  }

  return NextResponse.json({ ok: true, invitesSent, invitesFailed })
}
