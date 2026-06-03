/**
 * Returns `next` only if it is a safe same-origin local path, otherwise `fallback`.
 * Prevents open-redirects via an attacker-controlled `next` query param
 * (e.g. `//evil.com`, `/\evil.com`, or absolute `https://evil.com`).
 */
export function safeRedirectPath(next: string | null | undefined, fallback = '/dashboard'): string {
  if (typeof next !== 'string' || next.length === 0) return fallback
  if (!next.startsWith('/')) return fallback
  if (next.startsWith('//') || next.startsWith('/\\')) return fallback
  return next
}
