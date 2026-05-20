'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, Loader2, Download, FileText } from 'lucide-react'

interface Reconciliation {
  id: string; supplierGstin: string; supplierName: string; invoiceDate: string;
  totalValue: number; taxableValue: number; igst: number; cgst: number; sgst: number;
  matchScore: number; matchType: string; itcStatus: string; itcReason: string | null;
  vendor: string | null; amountPaise: number | null;
}

interface Upload {
  id: string; period: string; status: string; parsedRowCount: number | null;
  matchedCount: number | null; createdAt: Date;
}

interface Stats {
  eligible: number; blocked: number; pending: number; unmatched: number;
}

const ITC_CONFIG: Record<string, { label: string; color: string }> = {
  eligible: { label: 'Eligible', color: 'bg-green-100 text-green-700' },
  blocked: { label: 'Blocked', color: 'bg-red-100 text-red-700' },
  pending: { label: 'Pending', color: 'bg-amber-100 text-amber-700' },
  unmatched: { label: 'Unmatched', color: 'bg-stone-100 text-stone-600' },
}

type TabFilter = 'all' | 'eligible' | 'blocked' | 'pending' | 'unmatched'

export function GSTClient({ companyId, userId, uploads, reconciliations, stats }: {
  companyId: string; userId: string;
  uploads: Upload[]; reconciliations: Reconciliation[]; stats: Stats;
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [period, setPeriod] = useState('')
  const [tab, setTab] = useState<TabFilter>('all')

  const filtered = tab === 'all' ? reconciliations : reconciliations.filter(r => r.itcStatus === tab)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!period) { setError('Please select a period first'); return }
    setError(null)
    setUploading(true)

    try {
      const text = await file.text()
      const res = await fetch('/api/gst/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ json: text, period, companyId, userId }),
      })
      const data = await res.json() as { ok?: boolean; error?: string }
      if (!res.ok || !data.ok) {
        setError(data.error ?? 'Upload failed')
      } else {
        router.refresh()
      }
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function exportTally() {
    const eligible = reconciliations.filter(r => r.itcStatus === 'eligible')
    const rows = [
      ['Supplier GSTIN', 'Supplier Name', 'Invoice Date', 'Taxable Value', 'IGST', 'CGST', 'SGST', 'Total GST', 'ITC Status', 'Matched Expense'],
      ...eligible.map(r => [
        r.supplierGstin, r.supplierName, r.invoiceDate,
        r.taxableValue.toFixed(2), r.igst.toFixed(2), r.cgst.toFixed(2), r.sgst.toFixed(2),
        (r.igst + r.cgst + r.sgst).toFixed(2),
        r.itcStatus, r.vendor ?? 'Unmatched',
      ]),
    ]
    const csv = rows.map(r => r.map(v => `"${v}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gst-reconciliation-${uploads[0]?.period ?? 'export'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {(Object.entries(stats) as [keyof Stats, number][]).map(([key, val]) => (
          <div key={key} className="bg-white rounded-xl border border-stone-200 p-4">
            <p className="text-sm text-stone-500 capitalize">{key} ITC</p>
            <p className="text-2xl font-semibold text-stone-900 tabular-nums mt-1">{val}</p>
          </div>
        ))}
      </div>

      {/* Upload + period */}
      <div className="bg-white rounded-2xl border border-stone-200 p-6 mb-6">
        <h2 className="font-semibold text-stone-900 mb-4">Upload GSTR-2B</h2>
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          <div>
            <label className="block text-xs font-medium text-stone-600 mb-1">Period (MM-YYYY)</label>
            <input
              type="text"
              value={period}
              onChange={e => setPeriod(e.target.value)}
              placeholder="04-2025"
              className="h-9 px-3 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-32"
            />
          </div>
          <div className="mt-5">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading || !period}
              className="h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Upload JSON
            </button>
            <input ref={fileRef} type="file" accept=".json" onChange={handleUpload} className="hidden" />
          </div>
          {reconciliations.length > 0 && (
            <div className="mt-5">
              <button
                onClick={exportTally}
                className="h-9 px-4 bg-white border border-stone-200 text-stone-700 text-sm font-medium rounded-lg hover:bg-stone-50 flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Export Tally CSV
              </button>
            </div>
          )}
        </div>
        {uploads.length > 0 && (
          <div className="mt-4 flex gap-2 flex-wrap">
            {uploads.map(u => (
              <span key={u.id} className="inline-flex items-center gap-1.5 h-7 px-3 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-600">
                <FileText className="h-3 w-3" />
                {u.period} · {u.parsedRowCount ?? 0} invoices · {u.matchedCount ?? 0} matched
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Reconciliation table */}
      {reconciliations.length > 0 && (
        <>
          <div className="flex gap-1 mb-4 flex-wrap">
            {(['all', 'eligible', 'blocked', 'pending', 'unmatched'] as TabFilter[]).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`h-8 px-3 rounded-lg text-xs font-medium capitalize transition-colors ${tab === t ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'}`}
              >
                {t === 'all' ? `All (${reconciliations.length})` : `${t} (${reconciliations.filter(r => r.itcStatus === t).length})`}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-stone-100">
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Supplier</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">GSTIN</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Invoice date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">Taxable</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-stone-500">GST</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">ITC</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-stone-500">Match</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filtered.map(r => {
                  const cfg = ITC_CONFIG[r.itcStatus]
                  const totalGst = r.igst + r.cgst + r.sgst
                  return (
                    <tr key={r.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3">
                        <p className="text-sm text-stone-900">{r.supplierName}</p>
                        {r.vendor && <p className="text-xs text-stone-400">→ {r.vendor}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-stone-600">{r.supplierGstin || '—'}</td>
                      <td className="px-4 py-3 text-sm text-stone-600">{r.invoiceDate || '—'}</td>
                      <td className="px-4 py-3 text-sm font-mono tabular-nums text-right">₹{r.taxableValue.toFixed(0)}</td>
                      <td className="px-4 py-3 text-sm font-mono tabular-nums text-right">₹{totalGst.toFixed(0)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex h-6 px-2.5 items-center rounded-full text-xs font-medium ${cfg?.color ?? 'bg-stone-100 text-stone-600'}`}>
                          {cfg?.label ?? r.itcStatus}
                        </span>
                        {r.itcReason && <p className="text-xs text-stone-400 mt-0.5 max-w-48 truncate" title={r.itcReason}>{r.itcReason}</p>}
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500">
                        {r.matchType === 'unmatched' ? '—' : `${(r.matchScore * 100).toFixed(0)}% ${r.matchType}`}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {reconciliations.length === 0 && uploads.length === 0 && (
        <div className="bg-white rounded-2xl border border-stone-200 p-16 text-center">
          <FileText className="h-10 w-10 text-stone-200 mx-auto mb-3" />
          <p className="text-stone-500 text-sm">Upload a GSTR-2B JSON file to start reconciling expenses</p>
        </div>
      )}
    </>
  )
}
