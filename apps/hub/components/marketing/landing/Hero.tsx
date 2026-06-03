'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
  }),
}

export function Hero() {
  return (
    <section className="pt-16 pb-20 md:pt-24 md:pb-28">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] items-center">
          <motion.div initial="hidden" animate="show" className="max-w-3xl">
            <motion.p custom={0} variants={fadeUp} className="lp-kicker mb-5">
              Finance operations, simplified
            </motion.p>

            <motion.h1
              custom={1}
              variants={fadeUp}
              className="lp-display"
              style={{
                fontSize: 'clamp(44px, 7vw, 86px)',
                color: '#101522',
              }}
            >
              The finance stack that keeps pace with how teams move.
            </motion.h1>

            <motion.p
              custom={2}
              variants={fadeUp}
              className="lp-copy mt-6"
              style={{
                fontSize: '18px',
                maxWidth: '560px',
              }}
            >
              APOTSA brings spend policy, approvals, cards, reimbursements, and GST reconciliation into one operating layer, so finance can move faster without losing control.
            </motion.p>

            <motion.div custom={3} variants={fadeUp} className="flex flex-wrap gap-3 mt-10">
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 text-sm font-medium px-6 h-12 rounded-full bg-[#1747ff] text-white hover:bg-[#143ee0] transition-colors"
                >
                  Start free trial
                  <motion.svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    animate={{ x: [0, 2, 0] }}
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
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/demo"
                  className="inline-flex items-center text-sm font-medium px-6 h-12 rounded-full border border-[rgba(21,28,42,0.09)] bg-white/70 text-[#101522] hover:bg-white transition-colors"
                >
                  Book a demo
                </Link>
              </motion.div>
            </motion.div>

            <motion.div custom={4} variants={fadeUp} className="flex flex-wrap gap-2 mt-8">
              <span className="lp-chip">Policy controls</span>
              <span className="lp-chip">Fast reimbursements</span>
              <span className="lp-chip">GST-ready workflows</span>
            </motion.div>

            <motion.p custom={5} variants={fadeUp} className="mt-8 text-xs text-[#9aa3b2]">
              Free for teams under 10 · No credit card required
            </motion.p>
          </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="lp-panel-strong rounded-4xl p-5 md:p-6"
            >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="lp-metric">
                <p className="text-xs text-[#9aa3b2] uppercase tracking-[0.18em]">Recovered ITC</p>
                <p className="mt-3 text-3xl font-light tracking-[-0.04em] text-[#101522]">₹2.4L</p>
                <p className="mt-1 text-sm text-[#5f6677]">Average annual recovery per company</p>
              </div>
              <div className="lp-metric">
                <p className="text-xs text-[#9aa3b2] uppercase tracking-[0.18em]">Payout speed</p>
                <p className="mt-3 text-3xl font-light tracking-[-0.04em] text-[#101522]">10 sec</p>
                <p className="mt-1 text-sm text-[#5f6677]">UPI settlement with an audit trail</p>
              </div>
            </div>

            <div className="mt-4 rounded-[1.75rem] border border-[rgba(21,28,42,0.09)] bg-[#101522] p-5 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(23,71,255,0.35),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.08),transparent_28%)]" />
              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/55">Live operations</p>
                  <p className="mt-2 text-lg font-light tracking-[-0.03em]">438 reimbursements cleared this week</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-white/55">Approval latency</p>
                  <p className="mt-2 text-2xl font-light tracking-[-0.04em]">2.3h</p>
                </div>
              </div>

              <div className="relative mt-5 space-y-3">
                {[
                  ['Expense submitted', '2:14 PM', true],
                  ['Manager approved', '2:31 PM', true],
                  ['Finance review', 'Pending', false],
                ].map(([label, time, done], index) => (
                  <div key={label as string} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <div className={`h-2.5 w-2.5 rounded-full ${done ? 'bg-white' : 'bg-[#1747ff]'}`} />
                    <div className="flex-1">
                      <p className="text-sm text-white">{label as string}</p>
                      <p className="text-xs text-white/55">{index === 0 ? 'Client dinner · ₹12,400' : index === 1 ? 'Policy matched automatically' : 'Waiting on department head'}</p>
                    </div>
                    <p className="text-xs text-white/55">{time as string}</p>
                  </div>
                ))}
              </div>

              <div className="lp-scan-line absolute left-5 right-5 h-px bg-linear-to-r from-transparent via-white/70 to-transparent" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}