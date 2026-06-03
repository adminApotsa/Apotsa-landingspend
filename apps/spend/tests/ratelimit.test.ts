import { describe, it, expect } from 'vitest'
import { getClientIp, limit } from '@/lib/ratelimit'

describe('getClientIp', () => {
  it('takes the first x-forwarded-for IP', () => {
    const req = new Request('http://x', { headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } })
    expect(getClientIp(req)).toBe('1.2.3.4')
  })

  it('falls back to x-real-ip', () => {
    const req = new Request('http://x', { headers: { 'x-real-ip': '9.9.9.9' } })
    expect(getClientIp(req)).toBe('9.9.9.9')
  })

  it('defaults when no headers are present', () => {
    expect(getClientIp(new Request('http://x'))).toBe('127.0.0.1')
  })
})

describe('limit', () => {
  it('no-ops to success when Upstash is unconfigured', async () => {
    const res = await limit('ocr', 'ip:1.2.3.4')
    expect(res.success).toBe(true)
  })
})
