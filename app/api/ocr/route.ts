import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { extractReceiptData } from '@/lib/ai/claude'
import { assertOwnReceiptPath, downloadReceipt } from '@/lib/supabase/storage'
import { limit } from '@/lib/ratelimit'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { success } = await limit('ocr', user.id)
  if (!success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const { path } = await request.json() as { path?: string }
  if (!path) return NextResponse.json({ error: 'path required' }, { status: 400 })

  // Only the receipt's owner may OCR it — the path must live under the
  // caller's own storage folder. This removes the previous SSRF (arbitrary fetch).
  try {
    assertOwnReceiptPath(path, user.id)
  } catch {
    return NextResponse.json({ error: 'Invalid receipt path' }, { status: 400 })
  }

  try {
    const { bytes, contentType } = await downloadReceipt(path)
    const base64 = Buffer.from(bytes).toString('base64')
    const result = await extractReceiptData(base64, contentType)
    return NextResponse.json(result)
  } catch (err) {
    console.error('[ocr]', err)
    return NextResponse.json({ error: 'Failed to read receipt' }, { status: 500 })
  }
}
