'use server'

import { revalidatePath } from 'next/cache'
import { createId } from '@paralleldrive/cuid2'
import { eq, and, isNull } from 'drizzle-orm'
import { db, salaryStructures, payrollRuns, payslips, users } from '@apotsa/db'
import { requireRole } from '@apotsa/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'
import { calculatePayslip, grossMonthlyPaise } from '@/lib/payroll-calc'
import { getOrCreateBeneficiary, createTransfer } from '@/lib/cashfree'

const HR_MANAGERS = ['admin', 'hr_admin']
const ESIC_WAGE_THRESHOLD_PAISE = 21_000 * 100

export async function upsertSalaryStructure(input: {
  userId: string
  effectiveFrom: string
  annualCtcPaise: number
  basicPaise: number
  hraPaise: number
  specialAllowancePaise: number
  professionalTaxPaise: number
  pfApplicable?: boolean
  pfWageCeiling?: boolean
}) {
  const actor = await requireRole(HR_MANAGERS)
  if (!input.userId || !input.effectiveFrom) throw new Error('Employee and effective date are required')
  if (input.basicPaise <= 0) throw new Error('Basic pay must be greater than zero')

  const [targetUser] = await db.select({ id: users.id }).from(users).where(and(eq(users.id, input.userId), eq(users.companyId, actor.companyId))).limit(1)
  if (!targetUser) throw new Error('Employee not found')

  const grossPaise = grossMonthlyPaise({
    basicPaise: input.basicPaise,
    hraPaise: input.hraPaise,
    specialAllowancePaise: input.specialAllowancePaise,
    otherComponentsPaise: 0,
  })

  await db
    .update(salaryStructures)
    .set({ isActive: false, updatedAt: new Date() })
    .where(and(eq(salaryStructures.userId, input.userId), eq(salaryStructures.companyId, actor.companyId), eq(salaryStructures.isActive, true)))

  const id = createId()
  await db.insert(salaryStructures).values({
    id,
    companyId: actor.companyId,
    userId: input.userId,
    effectiveFrom: input.effectiveFrom,
    annualCtcPaise: input.annualCtcPaise,
    basicPaise: input.basicPaise,
    hraPaise: input.hraPaise,
    specialAllowancePaise: input.specialAllowancePaise,
    otherComponents: [],
    pfApplicable: input.pfApplicable ?? true,
    pfWageCeiling: input.pfWageCeiling ?? true,
    esicApplicable: grossPaise <= ESIC_WAGE_THRESHOLD_PAISE,
    professionalTaxPaise: input.professionalTaxPaise,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'payroll.salary_structure.set',
    entityType: 'salary_structure',
    entityId: id,
    metadata: { userId: input.userId, annualCtcPaise: input.annualCtcPaise },
  })

  revalidatePath('/payroll')
}

export async function createPayrollRun(periodMonth: number, periodYear: number) {
  const actor = await requireRole(HR_MANAGERS)
  if (periodMonth < 1 || periodMonth > 12) throw new Error('Invalid month')

  const [existingRun] = await db
    .select({ id: payrollRuns.id })
    .from(payrollRuns)
    .where(and(eq(payrollRuns.companyId, actor.companyId), eq(payrollRuns.periodYear, periodYear), eq(payrollRuns.periodMonth, periodMonth)))
    .limit(1)
  if (existingRun) throw new Error('A payroll run already exists for this period')

  const activeStructures = await db
    .select({
      userId: salaryStructures.userId,
      basicPaise: salaryStructures.basicPaise,
      hraPaise: salaryStructures.hraPaise,
      specialAllowancePaise: salaryStructures.specialAllowancePaise,
      pfApplicable: salaryStructures.pfApplicable,
      pfWageCeiling: salaryStructures.pfWageCeiling,
      esicApplicable: salaryStructures.esicApplicable,
      professionalTaxPaise: salaryStructures.professionalTaxPaise,
    })
    .from(salaryStructures)
    .innerJoin(users, eq(salaryStructures.userId, users.id))
    .where(and(eq(salaryStructures.companyId, actor.companyId), eq(salaryStructures.isActive, true), isNull(users.deletedAt)))

  if (activeStructures.length === 0) throw new Error('No employees have a salary structure set up yet')

  const runId = createId()
  let totalGrossPaise = 0
  let totalDeductionsPaise = 0
  let totalNetPaise = 0

  const payslipRows = activeStructures.map((s) => {
    const calc = calculatePayslip({
      basicPaise: s.basicPaise,
      hraPaise: s.hraPaise,
      specialAllowancePaise: s.specialAllowancePaise,
      otherComponentsPaise: 0,
      pfApplicable: s.pfApplicable,
      pfWageCeiling: s.pfWageCeiling,
      esicApplicable: s.esicApplicable,
      professionalTaxPaise: s.professionalTaxPaise,
    })
    totalGrossPaise += calc.grossPaise
    totalDeductionsPaise += calc.totalDeductionsPaise
    totalNetPaise += calc.netPayPaise

    return {
      id: createId(),
      companyId: actor.companyId,
      payrollRunId: runId,
      userId: s.userId,
      periodMonth,
      periodYear,
      grossPaise: calc.grossPaise,
      basicPaise: s.basicPaise,
      hraPaise: s.hraPaise,
      specialAllowancePaise: s.specialAllowancePaise,
      otherComponentsPaise: 0,
      employerPfPaise: calc.employerPfPaise,
      employeePfPaise: calc.employeePfPaise,
      employerEsicPaise: calc.employerEsicPaise,
      employeeEsicPaise: calc.employeeEsicPaise,
      professionalTaxPaise: calc.professionalTaxPaise,
      tdsEstimatedPaise: calc.tdsEstimatedPaise,
      totalDeductionsPaise: calc.totalDeductionsPaise,
      netPayPaise: calc.netPayPaise,
      disbursementStatus: 'pending' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  })

  await db.insert(payrollRuns).values({
    id: runId,
    companyId: actor.companyId,
    periodMonth,
    periodYear,
    status: 'draft',
    totalGrossPaise,
    totalDeductionsPaise,
    totalNetPaise,
    createdAt: new Date(),
    updatedAt: new Date(),
  })

  for (const row of payslipRows) {
    await db.insert(payslips).values(row)
  }

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'payroll.run.create',
    entityType: 'payroll_run',
    entityId: runId,
    metadata: { periodMonth, periodYear, employeeCount: payslipRows.length },
  })

  revalidatePath('/payroll')
  return { id: runId }
}

export async function approvePayrollRun(id: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [run] = await db
    .select()
    .from(payrollRuns)
    .where(and(eq(payrollRuns.id, id), eq(payrollRuns.companyId, actor.companyId)))
    .limit(1)
  if (!run) throw new Error('Payroll run not found')
  if (run.status !== 'draft') throw new Error('Only draft runs can be approved')

  await db
    .update(payrollRuns)
    .set({ status: 'approved', approvedById: actor.id, approvedAt: new Date(), updatedAt: new Date() })
    .where(eq(payrollRuns.id, id))

  const recipients = await db
    .select({ userId: payslips.userId })
    .from(payslips)
    .where(eq(payslips.payrollRunId, id))
  for (const r of recipients) {
    await notify({
      userId: r.userId,
      type: 'payroll.payslip',
      title: 'Payslip ready',
      body: `Your payslip for ${run.periodMonth}/${run.periodYear} is ready.`,
      link: '/payroll',
    })
  }

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'payroll.run.approve',
    entityType: 'payroll_run',
    entityId: id,
  })

  revalidatePath('/payroll')
}

export async function disbursePayslip(payslipId: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [payslip] = await db.select().from(payslips).where(eq(payslips.id, payslipId)).limit(1)
  if (!payslip || payslip.companyId !== actor.companyId) throw new Error('Payslip not found')

  const [run] = await db.select().from(payrollRuns).where(eq(payrollRuns.id, payslip.payrollRunId)).limit(1)
  if (!run || run.status !== 'approved') throw new Error('Payroll run must be approved before disbursing')

  const [employee] = await db.select().from(users).where(eq(users.id, payslip.userId)).limit(1)
  if (!employee) throw new Error('Employee not found')

  // Atomically claim the payout (pending -> processing) to prevent double-pay under concurrency.
  const claimed = await db
    .update(payslips)
    .set({ disbursementStatus: 'processing', updatedAt: new Date() })
    .where(and(eq(payslips.id, payslipId), eq(payslips.disbursementStatus, 'pending')))
    .returning({ id: payslips.id })
  if (claimed.length === 0) throw new Error('Already processed')

  try {
    const beneId = await getOrCreateBeneficiary(employee)
    const { transferId } = await createTransfer({
      beneId,
      amountPaise: payslip.netPayPaise,
      transferId: payslip.id,
      remarks: `Salary ${payslip.periodMonth}/${payslip.periodYear}`,
    })

    await db
      .update(payslips)
      .set({ disbursementStatus: 'processing', cashfreeTransferId: transferId, updatedAt: new Date() })
      .where(eq(payslips.id, payslipId))

    await notify({
      userId: payslip.userId,
      type: 'payroll.disbursement',
      title: 'Salary processing',
      body: `₹${(payslip.netPayPaise / 100).toLocaleString('en-IN')} is being transferred to your account.`,
      link: '/payroll',
    })

    await logAudit({
      companyId: actor.companyId,
      actorId: actor.id,
      action: 'payroll.disburse',
      entityType: 'payslip',
      entityId: payslipId,
      metadata: { transferId },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    await db
      .update(payslips)
      .set({ disbursementStatus: 'failed', disbursementFailureReason: message, updatedAt: new Date() })
      .where(eq(payslips.id, payslipId))
    throw new Error(message.includes('not set') ? 'Cashfree API not configured. Add credentials to .env.local.' : message)
  }

  revalidatePath('/payroll')
}

export async function markPayrollRunPaid(id: string) {
  const actor = await requireRole(HR_MANAGERS)

  const [run] = await db
    .select()
    .from(payrollRuns)
    .where(and(eq(payrollRuns.id, id), eq(payrollRuns.companyId, actor.companyId)))
    .limit(1)
  if (!run) throw new Error('Payroll run not found')
  if (run.status !== 'approved') throw new Error('Only approved runs can be marked paid')

  const unpaid = await db
    .select({ id: payslips.id })
    .from(payslips)
    .where(and(eq(payslips.payrollRunId, id), eq(payslips.disbursementStatus, 'pending')))
  if (unpaid.length > 0) throw new Error(`${unpaid.length} payslip(s) still pending disbursement`)

  await db.update(payrollRuns).set({ status: 'paid', paidAt: new Date(), updatedAt: new Date() }).where(eq(payrollRuns.id, id))

  await logAudit({
    companyId: actor.companyId,
    actorId: actor.id,
    action: 'payroll.run.mark_paid',
    entityType: 'payroll_run',
    entityId: id,
  })

  revalidatePath('/payroll')
}
