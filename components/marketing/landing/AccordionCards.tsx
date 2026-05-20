'use client'

import { useState, useRef } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useInView } from 'framer-motion'

const products = [
  {
    id: 'spend',
    name: 'Spend Management',
    status: 'Available now',
    tagline: 'Set policy once, then let the system route the rest.',
    features: [
      'AI receipt capture from photo, email, or WhatsApp',
      'Amount- and department-based approval routing',
      'GSTR-2B reconciliation with auto-match suggestions',
      'Bulk UPI payouts with 10-second settlement',
      'One-click export into accounting tools',
    ],
    cta: { label: 'Learn more', href: '/products/spend-management' },
  },
  {
    id: 'cards',
    name: 'Corporate Cards',
    status: 'Q2 2026',
    tagline: 'Issue cards with controls that travel with every payment.',
    features: [
      'Instant virtual card issuance',
      'Vendor-level and category spend controls',
      'Real-time transaction alerts and audit logs',
      'Automatic expense categorisation',
      'Block or unblock cards instantly',
    ],
    cta: { label: 'Join waitlist', href: '/products/cards' },
  },
  {
    id: 'hrm',
    name: 'Employee CRM',
    status: 'Q3 2026',
    tagline: 'Keep employee data, approvals, and payroll context in sync.',
    features: [
      'Digital onboarding with document collection',
      'Payroll integration — Greythr, Keka, Darwinbox',
      'Leave and attendance management',
      'HR analytics dashboard',
      'Employee self-service portal',
    ],
    cta: null,
  },
  {
    id: 'travel',
    name: 'Travel Management',
    status: 'Q4 2026',
    tagline: 'Policy-based booking with the expense trail attached automatically.',
    features: [
      'Flight and hotel booking within policy',
      'Auto-link bookings to expense reports',
      'Per-diem automation',
      'Travel request approvals',
      'GSTIN-compliant invoices',
    ],
    cta: null,
  },
]

export function AccordionCards() {
  const [open, setOpen] = useState<string>('spend')
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  return (
    <section className="py-24 md:py-32" ref={ref}>
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <motion.div
          className="mb-16"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <motion.p
            className="text-xs uppercase tracking-widest text-[#b0aba6] mb-5"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            Product suite
          </motion.p>
          <motion.h2
            style={{
              fontSize: 'clamp(30px, 4vw, 52px)',
              fontWeight: 300,
              lineHeight: 1.1,
              letterSpacing: '-0.03em',
              color: '#101522',
              maxWidth: '520px',
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            One system for spend, cards, approvals, and close.
          </motion.h2>
          <motion.p
            className="mt-4 lp-copy max-w-2xl"
            initial={{ opacity: 0, y: 10 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            Use one operating layer to keep policy, payments, and reconciliation aligned as the company scales.
          </motion.p>
        </motion.div>

        <div className="lp-panel rounded-[1.75rem] px-5 md:px-8">
          {products.map((p, i) => {
            const isOpen = open === p.id
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0 }}
                animate={inView ? { opacity: 1 } : {}}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                style={{ borderTop: i === 0 ? '1px solid rgba(21,28,42,0.08)' : 'none' }}
              >
                <button
                  onClick={() => setOpen(isOpen ? '' : p.id)}
                  className="w-full flex items-center justify-between py-6 text-left group"
                  style={{ borderBottom: isOpen ? 'none' : '1px solid rgba(21,28,42,0.08)' }}
                >
                  <div className="flex items-baseline gap-6">
                    <span
                      style={{
                        fontSize: 'clamp(18px, 2.2vw, 24px)',
                        fontWeight: 300,
                        letterSpacing: '-0.015em',
                        color: isOpen ? '#1747ff' : '#101522',
                        transition: 'color 0.2s',
                      }}
                    >
                      {p.name}
                    </span>
                    <span className="text-xs text-[#b0aba6] hidden md:block">{p.status}</span>
                  </div>
                  <motion.span
                    className="text-2xl leading-none shrink-0 ml-4 text-[#9aa3b2]"
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                  >
                    +
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden', borderBottom: '1px solid rgba(21,28,42,0.08)' }}
                    >
                      <motion.div
                        className="pb-8 grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16"
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: 0.1 }}
                      >
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ duration: 0.4, delay: 0.15 }}
                        >
                            <p className="text-sm text-[#5f6677] mb-6" style={{ fontWeight: 300, lineHeight: 1.7 }}>
                            {p.tagline}
                          </p>
                          <motion.ul className="space-y-3" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.05 } } }}>
                            {p.features.map((f) => (
                              <motion.li
                                key={f}
                                className="flex items-start gap-3"
                                variants={{
                                  hidden: { opacity: 0, x: -10 },
                                  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
                                }}
                              >
                                <span className="text-[#9aa3b2] mt-0.5 shrink-0">—</span>
                                <span className="text-sm text-[#5f6677]" style={{ fontWeight: 300 }}>{f}</span>
                              </motion.li>
                            ))}
                          </motion.ul>
                          {p.cta && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ duration: 0.4, delay: 0.3 }}
                            >
                              <Link
                                href={p.cta.href}
                                className="inline-flex items-center gap-1.5 mt-8 text-sm text-[#1747ff] hover:text-[#143ee0] transition-colors"
                              >
                                {p.cta.label} →
                              </Link>
                            </motion.div>
                          )}
                        </motion.div>
                        <div className="hidden md:flex items-center justify-center">
                          <motion.div
                            className="w-full rounded-xl"
                            style={{
                              height: '160px',
                              background: 'linear-gradient(180deg, rgba(255,255,255,0.92), rgba(243,239,233,0.75))',
                              border: '1px solid rgba(21,28,42,0.08)',
                            }}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.4, delay: 0.2 }}
                          />
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
