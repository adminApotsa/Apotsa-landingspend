import { describe, it, expect } from 'vitest'
import { companies, platformStaff, platformSettings, platformAuditLog } from '@apotsa/db'

describe('companies schema', () => {
  it('has the admin-panel-redesign columns', () => {
    const columnNames = Object.keys(companies)
    for (const col of [
      'industry', 'companySize', 'country', 'timezone', 'currency',
      'slug', 'status', 'planEmployeeLimit', 'mrr', 'renewalDate',
    ]) {
      expect(columnNames).toContain(col)
    }
  })
})

describe('platform tables', () => {
  it('platformStaff has id/email/name/createdAt', () => {
    expect(Object.keys(platformStaff)).toEqual(
      expect.arrayContaining(['id', 'email', 'name', 'createdAt']),
    )
  })
  it('platformSettings has the 3 default fields', () => {
    expect(Object.keys(platformSettings)).toEqual(
      expect.arrayContaining(['id', 'defaultCountry', 'defaultTimezone', 'defaultCurrency', 'updatedAt']),
    )
  })
  it('platformAuditLog has staffEmail/action/entityType/entityId', () => {
    expect(Object.keys(platformAuditLog)).toEqual(
      expect.arrayContaining(['id', 'staffEmail', 'action', 'entityType', 'entityId', 'metadata', 'createdAt']),
    )
  })
})
