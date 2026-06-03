'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { submitExpense } from '@/app/actions/expenses'
import { Upload, X, Loader2, Camera } from 'lucide-react'
import { formatINR } from '@/lib/utils'

interface Props {
  departments: Array<{ id: string; name: string }>
  defaultDepartmentId: string
  categories: string[]
  policy: { autoApproveLimitPaise: number; l1ThresholdPaise: number }
}

interface OcrResult {
  vendor: string | null
  gstin: string | null
  invoiceDate: string | null
  totalAmountPaise: number | null
  gstAmountPaise: number | null
  category: string
}

export function SubmitExpenseForm({ departments, defaultDepartmentId, categories, policy }: Props) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [receiptPath, setReceiptPath] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [vendor, setVendor] = useState('')
  const [amountRupees, setAmountRupees] = useState('')
  const [gstRupees, setGstRupees] = useState('')
  const [gstin, setGstin] = useState('')
  const [invoiceDate, setInvoiceDate] = useState('')
  const [category, setCategory] = useState(categories[0] ?? 'Other')
  const [departmentId, setDepartmentId] = useState(defaultDepartmentId || (departments[0]?.id ?? ''))
  const [description, setDescription] = useState('')

  const amountPaise = Math.round(parseFloat(amountRupees || '0') * 100)
  const gstAmountPaise = gstRupees ? Math.round(parseFloat(gstRupees) * 100) : null

  let approvalHint = ''
  if (amountPaise > 0) {
    if (amountPaise <= policy.autoApproveLimitPaise) {
      approvalHint = `Auto-approved (under ${formatINR(policy.autoApproveLimitPaise)})`
    } else if (amountPaise <= policy.l1ThresholdPaise) {
      approvalHint = 'Requires manager approval'
    } else {
      approvalHint = 'Requires manager + finance approval'
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setError(null)
    setUploading(true)
    setPreviewUrl(URL.createObjectURL(file))

    try {
      const fd = new FormData()
      fd.append('file', file)
      const uploadRes = await fetch('/api/upload', { method: 'POST', body: fd })
      const uploadData = await uploadRes.json() as { path?: string; error?: string }

      if (!uploadRes.ok || !uploadData.path) {
        setError(uploadData.error ?? 'Upload failed')
        setUploading(false)
        return
      }

      setReceiptPath(uploadData.path)
      setUploading(false)

      // OCR extraction
      setExtracting(true)
      const ocrRes = await fetch('/api/ocr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: uploadData.path }),
      })
      const ocr = await ocrRes.json() as OcrResult
      setExtracting(false)

      if (ocr.vendor) setVendor(ocr.vendor)
      if (ocr.totalAmountPaise) setAmountRupees((ocr.totalAmountPaise / 100).toFixed(2))
      if (ocr.gstAmountPaise) setGstRupees((ocr.gstAmountPaise / 100).toFixed(2))
      if (ocr.gstin) setGstin(ocr.gstin)
      if (ocr.invoiceDate) setInvoiceDate(ocr.invoiceDate)
      if (ocr.category && categories.includes(ocr.category)) setCategory(ocr.category)
    } catch {
      setError('Upload failed. Please try again.')
      setUploading(false)
      setExtracting(false)
    }
  }

  async function handleSubmit(isDraft: boolean) {
    setError(null)
    if (!vendor.trim()) { setError('Vendor is required'); return }
    if (!amountRupees || parseFloat(amountRupees) <= 0) { setError('Amount must be greater than 0'); return }
    if (!invoiceDate) { setError('Invoice date is required'); return }
    if (!departmentId) { setError('Department is required'); return }

    setSubmitting(true)
    try {
      await submitExpense({
        vendor: vendor.trim(),
        amountPaise,
        gstAmountPaise,
        gstin: gstin || null,
        invoiceDate,
        category,
        departmentId,
        description: description || null,
        receiptUrl: receiptPath,
        isDraft,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed')
      setSubmitting(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Main form */}
      <div className="lg:col-span-2 space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
          <h2 className="font-semibold text-stone-900">Expense details</h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Vendor *</label>
              <input
                value={vendor}
                onChange={e => setVendor(e.target.value)}
                placeholder="e.g. Swiggy, Uber, AWS"
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Amount (₹) *</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountRupees}
                onChange={e => setAmountRupees(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {approvalHint && (
                <p className={`text-xs mt-1 ${amountPaise <= policy.autoApproveLimitPaise ? 'text-green-600' : 'text-amber-600'}`}>
                  {approvalHint}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">GST amount (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={gstRupees}
                onChange={e => setGstRupees(e.target.value)}
                placeholder="0.00"
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Invoice date *</label>
              <input
                type="date"
                value={invoiceDate}
                onChange={e => setInvoiceDate(e.target.value)}
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Category *</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">GSTIN</label>
              <input
                value={gstin}
                onChange={e => setGstin(e.target.value.toUpperCase())}
                placeholder="22AAAAA0000A1Z5"
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Department *</label>
              <select
                value={departmentId}
                onChange={e => setDepartmentId(e.target.value)}
                className="w-full h-10 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
              >
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                placeholder="Add context for your approver…"
                className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="h-10 px-6 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Submit expense
          </button>
          <button
            onClick={() => handleSubmit(true)}
            disabled={submitting}
            className="h-10 px-6 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50 disabled:opacity-50 transition-colors"
          >
            Save as draft
          </button>
          <button
            onClick={() => router.push('/expenses')}
            className="h-10 px-4 text-stone-500 text-sm hover:text-stone-700"
          >
            Cancel
          </button>
        </div>
      </div>

      {/* Receipt upload sidebar */}
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-stone-200 p-6">
          <h2 className="font-semibold text-stone-900 mb-4">Receipt</h2>

          {previewUrl ? (
            <div className="relative">
              <img
                src={previewUrl}
                alt="Receipt"
                className="w-full rounded-xl border border-stone-200 object-cover max-h-64"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              <button
                onClick={() => { setReceiptPath(null); setPreviewUrl(null); if (fileRef.current) fileRef.current.value = '' }}
                className="absolute top-2 right-2 h-7 w-7 bg-white rounded-full border border-stone-200 flex items-center justify-center hover:bg-stone-50 shadow-sm"
              >
                <X className="h-3.5 w-3.5 text-stone-600" />
              </button>
              {extracting && (
                <div className="absolute inset-0 bg-white/80 rounded-xl flex items-center justify-center">
                  <div className="text-center">
                    <Loader2 className="h-6 w-6 animate-spin text-blue-600 mx-auto" />
                    <p className="text-xs text-stone-600 mt-2">Extracting data…</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full aspect-[4/3] border-2 border-dashed border-stone-200 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-stone-300 hover:bg-stone-50 transition-colors"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text-stone-400" />
                  <span className="text-sm text-stone-500">Uploading…</span>
                </>
              ) : (
                <>
                  <Upload className="h-6 w-6 text-stone-400" />
                  <span className="text-sm text-stone-600 font-medium">Upload receipt</span>
                  <span className="text-xs text-stone-400">JPG, PNG, WebP, PDF · max 10MB</span>
                </>
              )}
            </button>
          )}

          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          {!previewUrl && (
            <p className="text-xs text-stone-400 mt-3 text-center">
              AI will auto-fill the form from your receipt
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
