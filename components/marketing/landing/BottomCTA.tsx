'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'

export function BottomCTA() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  return (
    <section className="py-24 md:py-32 border-t border-[rgba(21,28,42,0.09)]" ref={ref}>
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10 text-center">
        <motion.p
          className="text-xs uppercase tracking-widest text-[#b0aba6] mb-8"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5 }}
        >
          Get started
        </motion.p>
        <motion.h2
          className="mx-auto"
          style={{
            fontSize: 'clamp(36px, 6vw, 72px)',
            fontWeight: 300,
            lineHeight: 1.05,
            letterSpacing: '-0.03em',
            color: '#101522',
            maxWidth: '680px',
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Move finance forward without the handoffs.
        </motion.h2>
        <motion.p
          className="mt-8 mx-auto text-[#6b6560]"
          style={{ fontSize: '18px', fontWeight: 300, lineHeight: 1.7, maxWidth: '400px' }}
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          Start with a tighter workflow, cleaner audit trail, and faster payouts.
        </motion.p>

        <motion.div
          className="flex flex-wrap items-center justify-center gap-3 mt-12"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          <motion.div
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 text-sm font-medium px-8 rounded-full bg-[#1747ff] text-white hover:bg-[#143ee0] transition-colors"
              style={{ height: '48px' }}
            >
              Start free trial
              <motion.svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                animate={{ x: [0, 3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <path
                  d="M1 7h12M7 1l6 6-6 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </motion.svg>
            </Link>
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link
              href="/demo"
              className="inline-flex items-center text-sm font-medium px-8 rounded-full border border-[rgba(21,28,42,0.09)] bg-white/70 text-[#101522] hover:bg-white transition-colors"
              style={{ height: '48px' }}
            >
              Book a demo
            </Link>
          </motion.div>
        </motion.div>

        <motion.p
          className="mt-8 text-xs text-[#9aa3b2]"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          Spend policy · Approvals · Cards · GST · Built in Bangalore
        </motion.p>
      </div>
    </section>
  )
}
