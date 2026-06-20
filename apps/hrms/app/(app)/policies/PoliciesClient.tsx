'use client'

import { useRef, useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Download, Trash2, Loader2 } from 'lucide-react'
import { createDocument, getDocumentDownloadUrl, deleteDocument } from '@/app/actions/documents'

interface Policy { id: string; name: string; createdAt: Date }

export function PoliciesClient({ policies, canManage }: { policies: Policy[]; canManage: boolean }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleUpload(file: File) {
    setError(null)
    startTransition(async () => {
      try {
        const formData = new FormData()
        formData.append('file', file)
        const res = await fetch('/api/documents/upload', { method: 'POST', body: formData })
        const data = await res.json() as { path?: string; mimeType?: string; fileSizeBytes?: number; error?: string }
        if (!res.ok || !data.path) throw new Error(data.error ?? 'Upload failed')
        await createDocument({
          userId: null,
          category: 'policy',
          name: file.name,
          storagePath: data.path,
          mimeType: data.mimeType,
          fileSizeBytes: data.fileSizeBytes,
        })
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to upload policy')
      }
    })
  }

  function handleDownload(id: string) {
    setError(null)
    startTransition(async () => {
      try {
        const url = await getDocumentDownloadUrl(id)
        window.open(url, '_blank')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to open document')
      }
    })
  }

  function handleDelete(id: string) {
    if (!confirm('Remove this policy document?')) return
    setError(null)
    startTransition(async () => {
      try {
        await deleteDocument(id)
        router.refresh()
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete')
      }
    })
  }

  return (
    <div>
      {error && <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>}

      {canManage && (
        <div className="flex justify-end mb-4">
          <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f) }} />
          <button onClick={() => fileInputRef.current?.click()} disabled={isPending} className="h-10 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Upload policy
          </button>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        <div className="divide-y divide-stone-50">
          {policies.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-6 py-3">
              <div>
                <p className="text-sm text-stone-900">{p.name}</p>
                <p className="text-xs text-stone-400">{new Date(p.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleDownload(p.id)} disabled={isPending} className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-blue-600 hover:bg-blue-50">
                  <Download className="h-3.5 w-3.5" />
                </button>
                {canManage && (
                  <button onClick={() => handleDelete(p.id)} disabled={isPending} className="h-7 w-7 flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {policies.length === 0 && <p className="px-6 py-8 text-center text-sm text-stone-400">No policy documents published yet.</p>}
        </div>
      </div>
    </div>
  )
}
