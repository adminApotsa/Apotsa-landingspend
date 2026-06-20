import { requireRole } from '@apotsa/auth'
import { db, payrollRuns, payslips, salaryStructures, users } from '@apotsa/db'
import { eq, and, desc, isNull } from 'drizzle-orm'
import { PayrollClient } from './PayrollClient'

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ run?: string }>
}) {
  const user = await requireRole(['admin', 'hr_admin', 'finance_manager'])
  const { run: selectedRunId } = await searchParams

  let runs: Array<{ id: string; periodMonth: number; periodYear: number; status: string; totalNetPaise: number }> = []
  let employees: Array<{ id: string; name: string; hasStructure: boolean; annualCtcPaise: number | null }> = []
  let selectedRun: { id: string; periodMonth: number; periodYear: number; status: string } | null = null
  let selectedPayslips: Array<{ id: string; userName: string; grossPaise: number; totalDeductionsPaise: number; netPayPaise: number; disbursementStatus: string }> = []

  try {
    runs = await db
      .select({ id: payrollRuns.id, periodMonth: payrollRuns.periodMonth, periodYear: payrollRuns.periodYear, status: payrollRuns.status, totalNetPaise: payrollRuns.totalNetPaise })
      .from(payrollRuns)
      .where(eq(payrollRuns.companyId, user.companyId))
      .orderBy(desc(payrollRuns.periodYear), desc(payrollRuns.periodMonth))

    const employeeRows = await db
      .select({ id: users.id, name: users.name, annualCtcPaise: salaryStructures.annualCtcPaise })
      .from(users)
      .leftJoin(salaryStructures, and(eq(salaryStructures.userId, users.id), eq(salaryStructures.isActive, true)))
      .where(and(eq(users.companyId, user.companyId), isNull(users.deletedAt)))
      .orderBy(users.name)
    employees = employeeRows.map((e) => ({ id: e.id, name: e.name, hasStructure: e.annualCtcPaise != null, annualCtcPaise: e.annualCtcPaise }))

    if (selectedRunId) {
      const [r] = await db
        .select({ id: payrollRuns.id, periodMonth: payrollRuns.periodMonth, periodYear: payrollRuns.periodYear, status: payrollRuns.status })
        .from(payrollRuns)
        .where(and(eq(payrollRuns.id, selectedRunId), eq(payrollRuns.companyId, user.companyId)))
        .limit(1)
      selectedRun = r ?? null

      if (selectedRun) {
        selectedPayslips = await db
          .select({
            id: payslips.id,
            userName: users.name,
            grossPaise: payslips.grossPaise,
            totalDeductionsPaise: payslips.totalDeductionsPaise,
            netPayPaise: payslips.netPayPaise,
            disbursementStatus: payslips.disbursementStatus,
          })
          .from(payslips)
          .innerJoin(users, eq(payslips.userId, users.id))
          .where(eq(payslips.payrollRunId, selectedRun.id))
          .orderBy(users.name)
      }
    }
  } catch {
    // DB not ready
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-stone-900">Payroll</h1>
        <p className="text-stone-500 mt-1 text-sm">CTC structures, payroll runs, and disbursement. TDS shown is an estimate only.</p>
      </div>
      <PayrollClient
        runs={runs}
        employees={employees}
        selectedRun={selectedRun}
        selectedPayslips={selectedPayslips}
        canDisburse={user.role === 'admin' || user.role === 'hr_admin'}
      />
    </div>
  )
}
