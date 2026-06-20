// Indian statutory payroll calculations. PF and ESIC follow well-defined
// statutory formulas. TDS is a rough ESTIMATE ONLY — see estimateMonthlyTds().

const PF_RATE = 0.12
const PF_WAGE_CEILING_PAISE = 15_000 * 100 // statutory PF wage ceiling: ₹15,000/month
const ESIC_WAGE_THRESHOLD_PAISE = 21_000 * 100 // ESIC applies only below this gross monthly wage
const ESIC_EMPLOYER_RATE = 0.0325
const ESIC_EMPLOYEE_RATE = 0.0075

export interface SalaryComponents {
  basicPaise: number
  hraPaise: number
  specialAllowancePaise: number
  otherComponentsPaise: number
  pfApplicable: boolean
  pfWageCeiling: boolean
  esicApplicable: boolean
  professionalTaxPaise: number
}

export function grossMonthlyPaise(s: Pick<SalaryComponents, 'basicPaise' | 'hraPaise' | 'specialAllowancePaise' | 'otherComponentsPaise'>): number {
  return s.basicPaise + s.hraPaise + s.specialAllowancePaise + s.otherComponentsPaise
}

/** Employee Provident Fund: 12% of basic, capped at the ₹15,000 wage ceiling unless disabled. */
export function computePf(basicPaise: number, pfApplicable: boolean, pfWageCeiling: boolean): { employerPfPaise: number; employeePfPaise: number } {
  if (!pfApplicable) return { employerPfPaise: 0, employeePfPaise: 0 }
  const wageBase = pfWageCeiling ? Math.min(basicPaise, PF_WAGE_CEILING_PAISE) : basicPaise
  const pf = Math.round(wageBase * PF_RATE)
  return { employerPfPaise: pf, employeePfPaise: pf }
}

/** ESIC: employer 3.25% + employee 0.75% of gross, only if gross is below the statutory threshold. */
export function computeEsic(grossPaise: number, esicApplicable: boolean): { employerEsicPaise: number; employeeEsicPaise: number } {
  if (!esicApplicable || grossPaise > ESIC_WAGE_THRESHOLD_PAISE) return { employerEsicPaise: 0, employeeEsicPaise: 0 }
  return {
    employerEsicPaise: Math.round(grossPaise * ESIC_EMPLOYER_RATE),
    employeeEsicPaise: Math.round(grossPaise * ESIC_EMPLOYEE_RATE),
  }
}

/**
 * ESTIMATE ONLY. Approximates monthly TDS under the new tax regime (FY 2025-26
 * slabs) on annualized gross pay. Ignores employee investment declarations,
 * regime choice, HRA/80C exemptions, and marginal relief on the Section 87A
 * rebate — it is a dashboard planning number, not a certified tax computation.
 * Do not use this for actual TDS deposits/filing without review by a CA.
 */
export function estimateMonthlyTds(grossMonthlyPaiseAmount: number): number {
  const annualGrossRupees = (grossMonthlyPaiseAmount * 12) / 100
  const standardDeduction = 75_000
  const taxableIncome = Math.max(0, annualGrossRupees - standardDeduction)

  if (taxableIncome <= 700_000) return 0 // Section 87A rebate (full, no marginal relief modeled)

  const slabs: [number, number, number][] = [
    [0, 400_000, 0],
    [400_000, 800_000, 0.05],
    [800_000, 1_200_000, 0.1],
    [1_200_000, 1_600_000, 0.15],
    [1_600_000, 2_000_000, 0.2],
    [2_000_000, 2_400_000, 0.25],
    [2_400_000, Infinity, 0.3],
  ]

  let tax = 0
  for (const [from, to, rate] of slabs) {
    if (taxableIncome <= from) break
    tax += (Math.min(taxableIncome, to) - from) * rate
  }

  const withCess = tax * 1.04 // 4% health & education cess
  return Math.round((withCess * 100) / 12) // monthly, in paise
}

export interface PayslipCalculation {
  grossPaise: number
  employerPfPaise: number
  employeePfPaise: number
  employerEsicPaise: number
  employeeEsicPaise: number
  professionalTaxPaise: number
  tdsEstimatedPaise: number
  totalDeductionsPaise: number
  netPayPaise: number
}

export function calculatePayslip(s: SalaryComponents): PayslipCalculation {
  const grossPaise = grossMonthlyPaise(s)
  const { employerPfPaise, employeePfPaise } = computePf(s.basicPaise, s.pfApplicable, s.pfWageCeiling)
  const { employerEsicPaise, employeeEsicPaise } = computeEsic(grossPaise, s.esicApplicable)
  const tdsEstimatedPaise = estimateMonthlyTds(grossPaise)
  const totalDeductionsPaise = employeePfPaise + employeeEsicPaise + s.professionalTaxPaise + tdsEstimatedPaise
  const netPayPaise = grossPaise - totalDeductionsPaise

  return {
    grossPaise,
    employerPfPaise,
    employeePfPaise,
    employerEsicPaise,
    employeeEsicPaise,
    professionalTaxPaise: s.professionalTaxPaise,
    tdsEstimatedPaise,
    totalDeductionsPaise,
    netPayPaise,
  }
}
