import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { invites, users, notifications } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'
import { createAdminClient } from '@/lib/supabase/admin'
import { limit, getClientIp } from '@/lib/ratelimit'

export async function POST(request: Request) {
  try {
    const { success } = await limit('invite', getClientIp(request))
    if (!success) {
      return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
    }

    const body = await request.json()
    const { token, name, password } = body

    // Validate inputs
    if (!token || !name || !password) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      )
    }

    // Fetch invite from DB
    const inviteResult = await db
      .select()
      .from(invites)
      .where(eq(invites.token, token))
      .limit(1)

    if (inviteResult.length === 0) {
      return NextResponse.json(
        { error: 'Invalid invitation' },
        { status: 404 }
      )
    }

    const invite = inviteResult[0]

    // Verify invite has not already been accepted (acceptedAt is set when used)
    if (invite.acceptedAt !== null || invite.revokedAt !== null) {
      return NextResponse.json(
        { error: 'This invitation is no longer valid' },
        { status: 400 }
      )
    }

    if (new Date() > invite.expiresAt) {
      return NextResponse.json(
        { error: 'This invitation has expired' },
        { status: 400 }
      )
    }

    // Use service role to create the auth user without email confirmation.
    const supabaseAdmin = createAdminClient()

    const { data: authData, error: signUpError } = await supabaseAdmin.auth.admin.createUser({
      email: invite.email,
      password,
      email_confirm: true, // Skip email confirmation — invite token is proof
      user_metadata: {
        name,
        invite_token: token,
      },
    })

    if (signUpError || !authData.user) {
      return NextResponse.json(
        { error: signUpError?.message || 'Failed to create account' },
        { status: 500 }
      )
    }

    // Create user in our DB — role/companyId/departmentId come from DB invite row only
    const userId = createId()
    await db.insert(users).values({
      id: userId,
      supabaseUserId: authData.user.id,
      email: invite.email,
      name,
      companyId: invite.companyId,         // ← from DB, never from request
      role: invite.role,                   // ← from DB, never from request
      departmentId: invite.departmentId ?? null, // ← from DB, never from request
      onboardingCompleted: 'true',
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Mark invite as accepted
    await db
      .update(invites)
      .set({ acceptedAt: new Date() })
      .where(eq(invites.id, invite.id))

    // Notify the inviter
    await db.insert(notifications).values({
      id: createId(),
      userId: invite.invitedById,
      type: 'invite_accepted',
      title: `${name} joined your team`,
      body: `${name} (${invite.email}) accepted your invitation`,
      link: '/people',
      readAt: null,
      createdAt: new Date(),
    })

    // Auto-sign-in using regular (non-admin) client so a session cookie is set
    const userSupabase = await createClient()
    const { error: signInError } = await userSupabase.auth.signInWithPassword({
      email: invite.email,
      password,
    })

    if (signInError) {
      // User was created but auto-sign-in failed — not critical, they can sign in manually
      return NextResponse.json({
        success: true,
        message: 'Account created. Please sign in.',
      })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Invite accept error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500 }
    )
  }
}
