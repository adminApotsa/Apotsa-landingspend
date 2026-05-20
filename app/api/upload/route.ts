import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { createId } from '@paralleldrive/cuid2'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const formData = await request.formData()
  const file = formData.get('file') as File | null

  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })

  const maxSize = 10 * 1024 * 1024 // 10MB
  if (file.size > maxSize) {
    return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
  }

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  if (!allowedTypes.includes(file.type)) {
    return NextResponse.json({ error: 'Invalid file type. Use JPG, PNG, WebP, or PDF.' }, { status: 400 })
  }

  const ext = file.name.split('.').pop() ?? 'jpg'
  const path = `receipts/${user.id}/${createId()}.${ext}`

  const { error } = await supabase.storage
    .from('receipts')
    .upload(path, file, { contentType: file.type, upsert: false })

  if (error) {
    // Storage bucket may not exist — return a graceful error
    console.error('[upload]', error)
    return NextResponse.json({ error: 'Upload failed. Please ensure Supabase storage bucket "receipts" exists.' }, { status: 500 })
  }

  const { data: { publicUrl } } = supabase.storage
    .from('receipts')
    .getPublicUrl(path)

  return NextResponse.json({ url: publicUrl })
}
