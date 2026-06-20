import { describe, it, expect } from 'vitest'
import { computePf, computeEsic, estimateMonthlyTds, calculatePayslip } from '@/lib/payroll-calc'

describe('computePf', () => {
  it('returns zero when PF is not applicable', () => {
    expect(computePf(50_000_00, false, true)).toEqual({ employerPfPaise: 0, employeePfPaise: 0 })
  })

  it('caps the wage base at the statutory ceiling when enabled', () => {
    // basic = 50,000; ceiling = 15,000 -> 12% of 15,000 = 1,800
    const result = computePf(50_000_00, true, true)
    expect(result).toEqual({ employerPfPaise: 1_800_00, employeePfPaise: 1_800_00 })
  })

  it('uses the full basic when the ceiling is disabled', () => {
    // 12% of 50,000 = 6,000
    const result = computePf(50_000_00, true, false)
    expect(result).toEqual({ employerPfPaise: 6_000_00, employeePfPaise: 6_000_00 })
  })
})

describe('computeEsic', () => {
  it('returns zero when not applicable', () => {
    expect(computeEsic(20_000_00, false)).toEqual({ employerEsicPaise: 0, employeeEsicPaise: 0 })
  })

  it('returns zero above the wage threshold even if applicable', () => {
    expect(computeEsic(25_000_00, true)).toEqual({ employerEsicPaise: 0, employeeEsicPaise: 0 })
  })

  it('computes employer 3.25% and employee 0.75% below the threshold', () => {
    const result = computeEsic(20_000_00, true)
    expect(result.employerEsicPaise).toBe(Math.round(20_000_00 * 0.0325))
    expect(result.employeeEsicPaise).toBe(Math.round(20_000_00 * 0.0075))
  })
})

describe('estimateMonthlyTds', () => {
  it('returns zero under the 87A rebate threshold', () => {
    // 50,000/month gross = 6,00,000/year, well under the 7,00,000 taxable rebate threshold
    expect(estimateMonthlyTds(50_000_00)).toBe(0)
  })

  it('returns a positive estimate well above the threshold', () => {
    // 2,00,000/month gross = 24,00,000/year, clearly taxable
    expect(estimateMonthlyTds(2_00_000_00)).toBeGreaterThan(0)
  })
})

describe('calculatePayslip', () => {
  it('nets out to gross minus deductions', () => {
    const result = calculatePayslip({
      basicPaise: 30_000_00,
      hraPaise: 12_000_00,
      specialAllowancePaise: 8_000_00,
      otherComponentsPaise: 0,
      pfApplicable: true,
      pfWageCeiling: true,
      esicApplicable: false,
      professionalTaxPaise: 200_00,
    })
    expect(result.grossPaise).toBe(50_000_00)
    expect(result.netPayPaise).toBe(result.grossPaise - result.totalDeductionsPaise)
    expect(result.totalDeductionsPaise).toBe(
      result.employeePfPaise + result.employeeEsicPaise + result.professionalTaxPaise + result.tdsEstimatedPaise
    )
  })
})
