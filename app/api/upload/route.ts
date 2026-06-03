import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { createId } from '@paralleldrive/cuid2'
import { limit } from '@/lib/ratelimit'

const EXT_BY_TYPE: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { success } = await limit('upload', user.id)
  if (!success) return NextResponse.json({ error: 'Too many requests' }, { status: 429 })

  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
  }

  const ext = EXT_BY_TYPE[file.type]
  if (!ext) {
    return NextResponse.json({ error: 'Invalid file type. Use JPG, PNG, WebP, or PDF.' }, { status: 400 })
  }

  // Object key is scoped to the user's own folder so storage RLS can enforce
  // per-user isolation. The bucket is private; reads go through signed URLs.
  const path = `${user.id}/${createId()}.${ext}`

  const { error } = await supabase.storage
    .from('receipts')
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) {
    console.error('[upload]', error)
    return NextResponse.json(
      { error: 'Upload failed. Please ensure the Supabase storage bucket "receipts" exists.' },
      { status: 500 }
    )
  }

  return NextResponse.json({ path })
}
