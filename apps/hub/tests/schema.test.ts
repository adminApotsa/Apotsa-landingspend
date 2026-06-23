import { describe, it, expect } from 'vitest'
import { companies } from '@apotsa/db'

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
