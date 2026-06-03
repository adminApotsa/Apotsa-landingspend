'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const testimonials = [
  {
    quote: 'We cut our month-end close from 3 days to 4 hours. The new approval flow keeps our finance team focused on exceptions, not admin.',
    name: 'Priya Sharma',
    role: 'CFO · TechVantage Pvt Ltd',
    stat: { value: '3 days → 4 hrs', label: 'month-end close' },
  },
  {
    quote: 'Employees forward the bill once and the workflow does the rest. Reimbursements now happen the same day without chasing anyone.',
    name: 'Rahul Mehta',
    role: 'Finance Manager · GrowthPeak Solutions',
    stat: { value: 'Same day', label: 'reimbursements' },
  },
  {
    quote: 'The GST matching surfaced credits we would have missed. It paid for the rollout in the first quarter.',
    name: 'Anjali Patel',
    role: 'Co-founder · ScaleUp India',
    stat: { value: '₹3.2L', label: 'ITC recovered' },
  },
]

export function Testimonials() {
  const [current, setCurrent] = useState(0)

  const prev = () => setCurrent((c) => (c === 0 ? testimonials.length - 1 : c - 1))
  const next = () => setCurrent((c) => (c === testimonials.length - 1 ? 0 : c + 1))

  return (
    <section className="py-24 md:py-32 border-t border-[rgba(21,28,42,0.09)]">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <p className="text-xs uppercase tracking-widest text-[#9aa3b2] mb-16">From the field</p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <blockquote
                  style={{
                    fontSize: 'clamp(18px, 2.5vw, 28px)',
                    fontWeight: 300,
                    lineHeight: 1.5,
                    letterSpacing: '-0.015em',
                    color: '#101522',
                  }}
                >
                  &ldquo;{testimonials[current].quote}&rdquo;
                </blockquote>

                <div className="mt-8">
                  <p className="text-sm font-medium text-[#101522]">{testimonials[current].name}</p>
                  <p className="text-sm text-[#9aa3b2] mt-0.5" style={{ fontWeight: 300 }}>{testimonials[current].role}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-4 mt-10">
              <button
                onClick={prev}
                className="w-9 h-9 rounded-full border border-[rgba(21,28,42,0.09)] flex items-center justify-center text-[#5f6677] hover:border-[#9aa3b2] hover:text-[#101522] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className="flex gap-1.5">
                {testimonials.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className="rounded-full transition-all duration-200"
                    style={{
                      width: i === current ? '20px' : '6px',
                      height: '6px',
                      background: i === current ? '#1747ff' : '#d8dee9',
                    }}
                  />
                ))}
              </div>
              <button
                onClick={next}
                className="w-9 h-9 rounded-full border border-[rgba(21,28,42,0.09)] flex items-center justify-center text-[#5f6677] hover:border-[#9aa3b2] hover:text-[#101522] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>

          <div className="lg:col-span-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="p-8 rounded-[1.75rem] lp-panel"
              >
                <p
                  style={{
                    fontSize: 'clamp(32px, 4vw, 48px)',
                    fontWeight: 300,
                    letterSpacing: '-0.04em',
                    color: '#101522',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {testimonials[current].stat.value}
                </p>
                <p className="mt-2 text-sm text-[#9aa3b2]" style={{ fontWeight: 300 }}>
                  {testimonials[current].stat.label}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
