import { describe, it, expect, beforeEach } from 'vitest'
import { createHmac } from 'node:crypto'
import { verifyCashfreeWebhook } from '@/lib/cashfree'

const SECRET = 'test_webhook_secret'

function sign(timestamp: string, body: string) {
  return createHmac('sha256', SECRET).update(timestamp + body).digest('base64')
}

describe('verifyCashfreeWebhook', () => {
  beforeEach(() => {
    process.env.CASHFREE_WEBHOOK_SECRET = SECRET
  })

  it('accepts a valid signature with a fresh timestamp', () => {
    const ts = String(Date.now())
    const body = '{"type":"TRANSFER_SUCCESS"}'
    expect(verifyCashfreeWebhook(body, sign(ts, body), ts)).toBe(true)
  })

  it('rejects a tampered body', () => {
    const ts = String(Date.now())
    const body = '{"type":"TRANSFER_SUCCESS"}'
    const sig = sign(ts, body)
    expect(verifyCashfreeWebhook('{"type":"TRANSFER_FAILED"}', sig, ts)).toBe(false)
  })

  it('rejects a wrong signature', () => {
    const ts = String(Date.now())
    const body = '{"x":1}'
    expect(verifyCashfreeWebhook(body, 'not-a-real-signature', ts)).toBe(false)
  })

  it('rejects an empty signature', () => {
    const ts = String(Date.now())
    expect(verifyCashfreeWebhook('{}', '', ts)).toBe(false)
  })

  it('rejects an ancient timestamp (replay window)', () => {
    const ts = String(Date.now() - 2 * 24 * 60 * 60 * 1000)
    const body = '{"x":1}'
    expect(verifyCashfreeWebhook(body, sign(ts, body), ts)).toBe(false)
  })

  it('throws when the secret is not configured', () => {
    delete process.env.CASHFREE_WEBHOOK_SECRET
    const ts = String(Date.now())
    expect(() => verifyCashfreeWebhook('{}', 'sig', ts)).toThrow()
  })
})
