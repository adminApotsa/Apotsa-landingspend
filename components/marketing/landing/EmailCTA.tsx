'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'

export function EmailCTA() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
  }

  return (
    <section className="py-20 md:py-24 border-t border-[rgba(21,28,42,0.09)]" ref={ref}>
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lp-panel rounded-4xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h2
              style={{
                fontSize: 'clamp(24px, 2.8vw, 36px)',
                fontWeight: 300,
                lineHeight: 1.2,
                letterSpacing: '-0.03em',
                color: '#101522',
              }}
            >
              See the rollout, pricing, and product updates first.
            </h2>
            <motion.p
              className="mt-3 text-sm text-[#5f6677]"
              style={{ fontWeight: 300 }}
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              Early access to new modules, launch announcements, and implementation notes.
            </motion.p>
          </motion.div>

          <motion.div
            className="w-full md:w-auto md:min-w-95 shrink-0"
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.p
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-sm text-[#6b6560]"
                >
                  ✓ You&apos;re on the list — we&apos;ll be in touch soon.
                </motion.p>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                    className="flex flex-col sm:flex-row gap-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter work email"
                    required
                    onHoverStart={() => setIsHovered(true)}
                    onHoverEnd={() => setIsHovered(false)}
                    whileFocus={{ scale: 1.02 }}
                    className="flex-1 px-4 h-12 rounded-full text-sm outline-none border border-[rgba(21,28,42,0.09)] bg-white text-[#101522] placeholder-[#9aa3b2] focus:border-[#1747ff] transition-colors"
                  />
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className="px-5 h-12 rounded-full text-sm font-medium bg-[#1747ff] text-white hover:bg-[#143ee0] transition-colors shrink-0"
                  >
                    Get access
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
