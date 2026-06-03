import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

export type LimitResult = {
  success: boolean
  limit: number
  remaining: number
  reset: number
}

const url = process.env.UPSTASH_REDIS_REST_URL
const token = process.env.UPSTASH_REDIS_REST_TOKEN

const redis = url && token ? new Redis({ url, token }) : null

if (!redis && process.env.NODE_ENV === 'production') {
  console.warn(
    '[ratelimit] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set — rate limiting is DISABLED'
  )
}

// Per-route sliding-window budgets: [requests, window]
const CONFIGS = {
  ocr: [20, '1 m'],
  upload: [30, '1 m'],
  invite: [10, '10 m'],
  onboarding: [5, '10 m'],
  waitlist: [10, '1 m'],
} as const

export type RouteKey = keyof typeof CONFIGS

const limiters = new Map<RouteKey, Ratelimit>()

function getLimiter(route: RouteKey): Ratelimit | null {
  if (!redis) return null
  let limiter = limiters.get(route)
  if (!limiter) {
    const [requests, window] = CONFIGS[route]
    limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(requests, window),
      prefix: `rl:${route}`,
      analytics: false,
    })
    limiters.set(route, limiter)
  }
  return limiter
}

/**
 * Rate-limit a request. No-ops (always succeeds) when Upstash is unconfigured,
 * so local dev and builds work without Redis.
 */
export async function limit(route: RouteKey, identifier: string): Promise<LimitResult> {
  const limiter = getLimiter(route)
  if (!limiter) return { success: true, limit: 0, remaining: 0, reset: 0 }
  return limiter.limit(identifier)
}

/** Best-effort client IP from proxy headers. */
export function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for')
  if (xff) return xff.split(',')[0]!.trim()
  return request.headers.get('x-real-ip') ?? '127.0.0.1'
}
