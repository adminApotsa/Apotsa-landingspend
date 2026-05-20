import { db } from '@/lib/db'
import {
  companies,
  users,
  departments,
  policies,
  expenses,
  approvals,
  reimbursements,
} from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { createId } from '@paralleldrive/cuid2'

const DEMO_COMPANY_ID = 'demo-company'
const DEMO_USER_FINANCE = 'demo-user-finance'
const DEMO_USER_OPS = 'demo-user-ops'
const DEMO_USER_ADMIN = 'demo-user-admin'

const DEMO_DEPT_FINANCE = 'demo-finance'
const DEMO_DEPT_OPS = 'demo-ops'
const DEMO_DEPT_ADMIN = 'demo-admin'

export async function seedDemoData() {
  try {
    // Check if demo data already exists
    const existing = await db.select().from(companies).where(eq(companies.id, DEMO_COMPANY_ID)).limit(1)
    if (existing.length > 0) {
      return { success: true, message: 'Demo data already exists' }
    }

    // ─── 1. Create demo company ───────────────────────────────────────────────
    await db.insert(companies).values({
      id: DEMO_COMPANY_ID,
      name: 'APOTSA Demo Pvt Ltd',
      gstin: '27ABCDE1234F1Z5',
      pan: 'ABCDE1234F',
      logoUrl: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    const now = new Date()

    // ─── 2. Create demo users ────────────────────────────────────────────────
    const demoUsers = [
      {
        id: DEMO_USER_FINANCE,
        supabaseUserId: DEMO_USER_FINANCE,
        email: 'demo.finance@apotsa.com',
        name: 'Asha Mehta',
        role: 'finance_manager' as const,
        departmentId: DEMO_DEPT_FINANCE,
        bankAccountNumber: '1234567890',
        bankIfsc: 'HDFC0000001',
        upiId: 'asha.mehta@hdfc',
        accountHolderName: 'Asha Mehta',
      },
      {
        id: DEMO_USER_OPS,
        supabaseUserId: DEMO_USER_OPS,
        email: 'demo.ops@apotsa.com',
        name: 'Rahul Verma',
        role: 'department_head' as const,
        departmentId: DEMO_DEPT_OPS,
        bankAccountNumber: '0987654321',
        bankIfsc: 'ICIC0000001',
        upiId: 'rahul.verma@icici',
        accountHolderName: 'Rahul Verma',
      },
      {
        id: DEMO_USER_ADMIN,
        supabaseUserId: DEMO_USER_ADMIN,
        email: 'demo.admin@apotsa.com',
        name: 'Neha Rao',
        role: 'admin' as const,
        departmentId: DEMO_DEPT_ADMIN,
        bankAccountNumber: '5555666677',
        bankIfsc: 'AXIS0000001',
        upiId: 'neha.rao@axis',
        accountHolderName: 'Neha Rao',
      },
    ]

    for (const user of demoUsers) {
      await db.insert(users).values({
        id: user.id,
        supabaseUserId: user.supabaseUserId,
        companyId: DEMO_COMPANY_ID,
        email: user.email,
        name: user.name,
        role: user.role,
        departmentId: user.departmentId,
        avatarUrl: null,
        onboardingCompleted: 'true',
        bankAccountNumber: user.bankAccountNumber,
        bankIfsc: user.bankIfsc,
        upiId: user.upiId,
        accountHolderName: user.accountHolderName,
        createdAt: now,
        updatedAt: now,
      })
    }

    // ─── 3. Create demo departments ──────────────────────────────────────────
    const demoDepts = [
      {
        id: DEMO_DEPT_FINANCE,
        name: 'Finance',
        monthlyBudgetPaise: 50000000, // ₹500,000
        ownerId: DEMO_USER_FINANCE,
      },
      {
        id: DEMO_DEPT_OPS,
        name: 'Operations',
        monthlyBudgetPaise: 75000000, // ₹750,000
        ownerId: DEMO_USER_OPS,
      },
      {
        id: DEMO_DEPT_ADMIN,
        name: 'Administration',
        monthlyBudgetPaise: 30000000, // ₹300,000
        ownerId: DEMO_USER_ADMIN,
      },
    ]

    for (const dept of demoDepts) {
      await db.insert(departments).values({
        id: dept.id,
        companyId: DEMO_COMPANY_ID,
        name: dept.name,
        monthlyBudgetPaise: dept.monthlyBudgetPaise,
        ownerId: dept.ownerId,
        createdAt: now,
        updatedAt: now,
      })
    }

    // ─── 4. Create demo policy ──────────────────────────────────────────────
    await db.insert(policies).values({
      id: createId(),
      companyId: DEMO_COMPANY_ID,
      autoApproveLimitPaise: 500000, // ₹5,000
      l1ThresholdPaise: 1000000, // ₹10,000
      l2ThresholdPaise: 9999999999, // ₹99,999,999.99
      expenseCategories: ['Travel', 'Food', 'Office Supplies', 'Software', 'Hardware', 'Other'],
      createdAt: now,
      updatedAt: now,
    })

    // ─── 5. Create demo expenses ────────────────────────────────────────────
    const getDateString = (daysAgo: number) => {
      const d = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000)
      return d.toISOString().split('T')[0]
    }

    const demoExpenses = [
      {
        id: createId(),
        category: 'Travel',
        vendor: 'Indigo Airlines',
        amountPaise: 450000, // ₹4,500
        gstAmountPaise: 81000, // ₹810 (18% GST)
        invoiceDate: getDateString(5),
        description: 'Flight to Mumbai for client meeting',
        status: 'approved' as const,
        gstin: '29AABCT1234H1Z0',
      },
      {
        id: createId(),
        category: 'Food',
        vendor: 'Taj Hotel Delhi',
        amountPaise: 120000, // ₹1,200
        gstAmountPaise: 21600, // ₹216 (18% GST)
        invoiceDate: getDateString(3),
        description: 'Team lunch during quarterly planning',
        status: 'pending_l1' as const,
        gstin: '07AABCT1234H1Z0',
      },
      {
        id: createId(),
        category: 'Office Supplies',
        vendor: 'Staples India',
        amountPaise: 85000, // ₹850
        gstAmountPaise: 15300, // ₹153 (18% GST)
        invoiceDate: getDateString(2),
        description: 'Notebooks and stationery for office',
        status: 'draft' as const,
        gstin: '27AABCT1234H1Z0',
      },
      {
        id: createId(),
        category: 'Software',
        vendor: 'Adobe Creative Cloud',
        amountPaise: 650000, // ₹6,500
        gstAmountPaise: 117000, // ₹1,170 (18% GST)
        invoiceDate: getDateString(1),
        description: 'Annual subscription for Adobe Creative Suite',
        status: 'pending_l2' as const,
        gstin: '33AABCT1234H1Z0',
      },
      {
        id: createId(),
        category: 'Hardware',
        vendor: 'Apple Store',
        amountPaise: 1200000, // ₹12,000
        gstAmountPaise: 216000, // ₹2,160 (18% GST)
        invoiceDate: getDateString(4),
        description: 'Magic Mouse for office workstations',
        status: 'approved' as const,
        gstin: '18AABCT1234H1Z0',
      },
    ]

    const expenseIds: string[] = []
    for (const exp of demoExpenses) {
      const { id, ...data } = exp
      expenseIds.push(id)
      await db.insert(expenses).values({
        id,
        companyId: DEMO_COMPANY_ID,
        submittedById: DEMO_USER_OPS,
        departmentId: DEMO_DEPT_OPS,
        amountPaise: data.amountPaise,
        category: data.category,
        vendor: data.vendor,
        gstin: data.gstin || null,
        gstAmountPaise: data.gstAmountPaise || null,
        invoiceDate: data.invoiceDate as any,
        description: data.description,
        receiptUrl: null,
        status: data.status,
        currentApproverId: data.status === 'pending_l1' ? DEMO_USER_ADMIN : data.status === 'pending_l2' ? DEMO_USER_FINANCE : null,
        createdAt: now,
        updatedAt: now,
      })
    }

    // ─── 6. Create demo approvals ────────────────────────────────────────────
    // Approval for first approved expense
    await db.insert(approvals).values({
      id: createId(),
      expenseId: expenseIds[0],
      approverId: DEMO_USER_ADMIN,
      level: 1,
      action: 'approved' as const,
      comment: 'Approved for travel',
      createdAt: now,
    })

    // Approval for second expense (pending at L1)
    await db.insert(approvals).values({
      id: createId(),
      expenseId: expenseIds[1],
      approverId: DEMO_USER_ADMIN,
      level: 1,
      action: 'approved' as const,
      comment: 'Team lunch approved',
      createdAt: now,
    })

    // ─── 7. Create demo reimbursements ──────────────────────────────────────
    await db.insert(reimbursements).values({
      id: createId(),
      expenseId: expenseIds[0],
      userId: DEMO_USER_OPS,
      amountPaise: 450000,
      cashfreeTransferId: 'DEMO_TRANSFER_001',
      status: 'paid' as const,
      createdAt: now,
      updatedAt: now,
    })

    await db.insert(reimbursements).values({
      id: createId(),
      expenseId: expenseIds[4],
      userId: DEMO_USER_OPS,
      amountPaise: 1200000,
      cashfreeTransferId: 'DEMO_TRANSFER_002',
      status: 'processing' as const,
      createdAt: now,
      updatedAt: now,
    })

    return {
      success: true,
      message: 'Demo data seeded successfully',
      stats: {
        company: 1,
        users: 3,
        departments: 3,
        expenses: 5,
        approvals: 2,
        reimbursements: 2,
      },
    }
  } catch (error) {
    console.error('Error seeding demo data:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getDemoDataStats() {
  try {
    const companyCount = await db.select().from(companies).where(eq(companies.id, DEMO_COMPANY_ID))
    if (companyCount.length === 0) {
      return { exists: false }
    }

    const [userCount, deptCount, expenseCount, approvalCount, reimbursementCount] = await Promise.all([
      db.select().from(users).where(eq(users.companyId, DEMO_COMPANY_ID)),
      db.select().from(departments).where(eq(departments.companyId, DEMO_COMPANY_ID)),
      db.select().from(expenses).where(eq(expenses.companyId, DEMO_COMPANY_ID)),
      db.select().from(approvals),
      db.select().from(reimbursements),
    ])

    return {
      exists: true,
      company: companyCount[0],
      stats: {
        users: userCount.length,
        departments: deptCount.length,
        expenses: expenseCount.length,
        approvals: approvalCount.length,
        reimbursements: reimbursementCount.length,
      },
    }
  } catch (error) {
    console.error('Error getting demo data stats:', error)
    return { exists: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}
