import type { CookieOptions } from '@supabase/ssr'

export const DEMO_SESSION_COOKIE = 'apotsa_demo_session'

export type DemoSession = {
  id: string
  supabaseUserId: string
  email: string
  name: string
  role: 'admin' | 'finance_manager' | 'department_head' | 'employee'
  companyId: string
  departmentId: string | null
  onboardingCompleted: string
  company: {
    id: string
    name: string
    gstin: string | null
    pan: string | null
    logoUrl: string | null
  }
}

export const DEMO_ACCOUNTS = [
  {
    label: 'Finance lead',
    email: 'demo.finance@apotsa.com',
    password: 'Demo1234!',
    session: {
      id: 'demo-user-finance',
      supabaseUserId: 'demo-user-finance',
      email: 'demo.finance@apotsa.com',
      name: 'Asha Mehta',
      role: 'finance_manager',
      companyId: 'demo-company',
      departmentId: 'demo-finance',
      onboardingCompleted: 'true',
      company: {
        id: 'demo-company',
        name: 'APOTSA Demo Pvt Ltd',
        gstin: '27ABCDE1234F1Z5',
        pan: 'ABCDE1234F',
        logoUrl: null,
      },
    } satisfies DemoSession,
  },
  {
    label: 'Ops manager',
    email: 'demo.ops@apotsa.com',
    password: 'Demo1234!',
    session: {
      id: 'demo-user-ops',
      supabaseUserId: 'demo-user-ops',
      email: 'demo.ops@apotsa.com',
      name: 'Rahul Verma',
      role: 'department_head',
      companyId: 'demo-company',
      departmentId: 'demo-ops',
      onboardingCompleted: 'true',
      company: {
        id: 'demo-company',
        name: 'APOTSA Demo Pvt Ltd',
        gstin: '27ABCDE1234F1Z5',
        pan: 'ABCDE1234F',
        logoUrl: null,
      },
    } satisfies DemoSession,
  },
  {
    label: 'Admin',
    email: 'demo.admin@apotsa.com',
    password: 'Demo1234!',
    session: {
      id: 'demo-user-admin',
      supabaseUserId: 'demo-user-admin',
      email: 'demo.admin@apotsa.com',
      name: 'Neha Rao',
      role: 'admin',
      companyId: 'demo-company',
      departmentId: 'demo-admin',
      onboardingCompleted: 'true',
      company: {
        id: 'demo-company',
        name: 'APOTSA Demo Pvt Ltd',
        gstin: '27ABCDE1234F1Z5',
        pan: 'ABCDE1234F',
        logoUrl: null,
      },
    } satisfies DemoSession,
  },
] as const

export function getDemoAccount(email: string, password: string) {
  return DEMO_ACCOUNTS.find(
    (account) => account.email.toLowerCase() === email.toLowerCase() && account.password === password
  )
}

export function encodeDemoSession(session: DemoSession) {
  return encodeURIComponent(JSON.stringify(session))
}

export function decodeDemoSession(cookieValue: string | undefined | null) {
  if (!cookieValue) return null

  try {
    const parsed = JSON.parse(decodeURIComponent(cookieValue)) as DemoSession
    if (!parsed?.supabaseUserId || !parsed?.companyId) return null
    return parsed
  } catch {
    return null
  }
}

export function buildDemoCookieOptions(): Partial<CookieOptions> {
  return {
    path: '/',
    sameSite: 'lax',
  }
}