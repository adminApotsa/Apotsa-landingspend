'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const extractedFields = [
  { label: 'Vendor', value: 'Swiggy Business' },
  { label: 'Amount', value: '₹2,840.00' },
  { label: 'GSTIN', value: '29AAGCS4259H1ZT' },
  { label: 'Date', value: '11 May 2026' },
  { label: 'Category', value: 'Meals & Entertainment' },
]

function ReceiptCard() {
  return (
    <div
      className="lp-float rounded-2xl p-6 relative overflow-hidden shrink-0"
      style={{
        width: '190px',
        background: '#f7f5f2',
        border: '1px solid #e8e4e0',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
      }}
    >
      <div className="mb-4">
        <div className="w-8 h-8 rounded-lg mb-3 bg-[#e8e4e0]" />
        <div className="h-2.5 rounded-full mb-1.5 bg-[#e8e4e0]" style={{ width: '80%' }} />
        <div className="h-2 rounded-full bg-[#f0ede9]" style={{ width: '55%' }} />
      </div>
      <div className="h-px bg-[#e8e4e0] my-3" />
      {[90, 65, 75].map((w, i) => (
        <div key={i} className="flex justify-between items-center mb-2">
          <div className="h-2 rounded-full bg-[#e8e4e0]" style={{ width: `${w}%` }} />
          <div className="h-2 rounded-full ml-4 bg-[#f0ede9]" style={{ width: '24px' }} />
        </div>
      ))}
      <div className="h-px bg-[#e8e4e0] my-3" />
      <div className="flex justify-between items-center">
        <div className="h-2.5 rounded-full bg-[#e8e4e0]" style={{ width: '40%' }} />
        <div className="h-2.5 rounded-full bg-[#0c0a08]" style={{ width: '28%' }} />
      </div>
      <div
        className="lp-scan-line absolute left-0 right-0 h-px pointer-events-none"
        style={{ background: 'linear-gradient(90deg, transparent, #2D2DF1, transparent)' }}
      />
    </div>
  )
}

function FieldsPanel({ step }: { step: number }) {
  return (
    <div
      className="rounded-2xl p-5 flex flex-col gap-3 shrink-0"
      style={{
        width: '250px',
        background: '#ffffff',
        border: '1px solid #e8e4e0',
        boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
      }}
    >
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[#2D2DF1] animate-pulse" />
        <span className="text-xs text-[#6b6560]">Extracting fields…</span>
      </div>

      {extractedFields.map((field, i) => (
        <AnimatePresence key={field.label}>
          {step > i && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-start justify-between"
            >
              <span className="text-xs text-[#b0aba6]">{field.label}</span>
              <span className="text-xs font-medium text-right text-[#0c0a08]" style={{ maxWidth: '140px' }}>{field.value}</span>
            </motion.div>
          )}
        </AnimatePresence>
      ))}

      {step >= extractedFields.length && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="mt-1 flex items-center gap-2 px-3 py-2 rounded-lg bg-[#f7f5f2] border border-[#e8e4e0]"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="7" cy="7" r="6.25" stroke="#0c0a08" strokeWidth="1" />
            <path d="M4.5 7l2 2 3.5-3.5" stroke="#0c0a08" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-xs text-[#6b6560]">Extracted · Ready to submit</span>
        </motion.div>
      )}
    </div>
  )
}

export function AIVisualization() {
  const [step, setStep] = useState(0)
  const [cycle, setCycle] = useState(0)

  useEffect(() => {
    setStep(0)
    const timers: ReturnType<typeof setTimeout>[] = []
    extractedFields.forEach((_, i) => {
      timers.push(setTimeout(() => setStep(i + 1), 1400 + i * 600))
    })
    const loopDelay = 1400 + extractedFields.length * 600 + 2400
    timers.push(setTimeout(() => setCycle((c) => c + 1), loopDelay))
    return () => timers.forEach(clearTimeout)
  }, [cycle])

  return (
    <section className="py-24 md:py-32 border-t border-[#e8e4e0]">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#b0aba6] mb-5">AI-powered</p>
            <h2
              style={{
                fontSize: 'clamp(30px, 4vw, 52px)',
                fontWeight: 300,
                lineHeight: 1.1,
                letterSpacing: '-0.025em',
                color: '#0c0a08',
                maxWidth: '440px',
              }}
            >
              Receipt to reimbursement in 60 seconds
            </h2>
            <p className="mt-6 text-[#6b6560]" style={{ fontSize: '16px', fontWeight: 300, lineHeight: 1.7, maxWidth: '380px' }}>
              Snap a photo or forward the receipt on WhatsApp. Claude reads the vendor, amount, GSTIN, and date instantly. No manual entry.
            </p>
            <div className="mt-10 flex flex-col gap-5">
              {[
                { step: '01', title: 'Capture', desc: 'Photo, PDF, email, or WhatsApp forward' },
                { step: '02', title: 'Extract', desc: 'Claude reads all fields in under 3 seconds' },
                { step: '03', title: 'Submit', desc: 'One tap to send for approval' },
              ].map((s) => (
                <div key={s.step} className="flex items-start gap-5">
                  <span className="text-xs text-[#b0aba6] mt-0.5 shrink-0 font-medium w-5">{s.step}</span>
                  <div>
                    <p className="text-sm font-medium text-[#0c0a08] mb-0.5">{s.title}</p>
                    <p className="text-sm text-[#b0aba6]" style={{ fontWeight: 300 }}>{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 md:gap-10 overflow-hidden">
            <ReceiptCard />
            <div className="flex flex-col items-center gap-1 shrink-0">
              <svg width="28" height="14" viewBox="0 0 28 14" fill="none">
                <path d="M0 7h24M18 2l8 5-8 5" stroke="#b0aba6" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-xs text-[#b0aba6]">Claude</span>
            </div>
            <FieldsPanel step={step} />
          </div>
        </div>
      </div>
    </section>
  )
}
