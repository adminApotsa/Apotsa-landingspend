import { describe, it, expect } from 'vitest'
import { parseGstr2b } from '@/lib/gst/parse-gstr2b'

describe('parseGstr2b', () => {
  it('parses a standard b2b structure', () => {
    const raw = JSON.stringify({
      data: {
        docdata: {
          b2b: [
            {
              ctin: '27ABCDE1234F1Z5',
              trdnm: 'Acme',
              inv: [{ inum: 'INV-1', idt: '01-04-2025', val: 1180, txval: 1000, iamt: 180, rt: 18, itcavl: 'Y' }],
            },
          ],
        },
      },
    })
    const res = parseGstr2b(raw)
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.totalInvoices).toBe(1)
      expect(res.invoices[0].supplierGstin).toBe('27ABCDE1234F1Z5')
      expect(res.invoices[0].itcAvailable).toBe(true)
    }
  })

  it('errors when the b2b section is missing', () => {
    expect(parseGstr2b(JSON.stringify({ data: {} })).ok).toBe(false)
  })

  it('errors on invalid JSON', () => {
    expect(parseGstr2b('not json').ok).toBe(false)
  })

  it('errors on a non-object payload', () => {
    expect(parseGstr2b(JSON.stringify(42)).ok).toBe(false)
  })
})
