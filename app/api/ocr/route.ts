import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { extractReceiptData } from '@/lib/ai/claude'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { imageUrl } = await request.json() as { imageUrl?: string }
  if (!imageUrl) return NextResponse.json({ error: 'imageUrl required' }, { status: 400 })

  const result = await extractReceiptData(imageUrl)
  return NextResponse.json(result)
}
