'use client'

import { useRef } from 'react'
import Link from 'next/link'
import { motion, useInView } from 'framer-motion'

const cards = [
  {
    title: 'SSO / SAML',
    desc: 'Connect to Okta, Google Workspace, or Azure AD with one login for the whole finance stack.',
  },
  {
    title: 'Custom integrations',
    desc: 'REST API and webhooks for ERP, payroll, accounting, and internal workflows.',
  },
  {
    title: 'Dedicated support',
    desc: 'Named CSM, implementation help, and direct access to the engineering team.',
  },
  {
    title: 'Audit logs',
    desc: 'Every action, approver, and payout recorded in a clean exportable audit trail.',
  },
  {
    title: 'Advanced analytics',
    desc: 'Spend by department, vendor, category, and GL code with dashboards on request.',
  },
  {
    title: '99.9% uptime SLA',
    desc: 'Month-end won\'t wait. Guaranteed uptime, with credits if we miss the mark.',
  },
]

export function EnterpriseCards() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-50px' })

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    show: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as any },
    }),
  }

  return (
    <section className="py-24 md:py-32 border-t border-[rgba(21,28,42,0.09)]" ref={ref}>
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="text-xs uppercase tracking-widest text-[#b0aba6] mb-5">Enterprise</p>
            <h2
              style={{
                fontSize: 'clamp(30px, 4vw, 52px)',
                fontWeight: 300,
                lineHeight: 1.1,
                letterSpacing: '-0.03em',
                color: '#101522',
              }}
            >
              Controls for every stage of finance ops.
            </h2>
          </motion.div>
          <motion.div
            className="flex items-end"
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <p className="text-[#5f6677]" style={{ fontSize: '16px', fontWeight: 300, lineHeight: 1.7 }}>
              For teams that need permissions, auditability, and rollout support without slowing the business down.
            </p>
          </motion.div>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-[rgba(21,28,42,0.08)] rounded-[1.75rem] overflow-hidden"
          initial="hidden"
          animate={inView ? 'show' : 'hidden'}
        >
          {cards.map((card, i) => (
            <motion.div
              key={card.title}
              custom={i}
              variants={cardVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="p-7 bg-[#fbfaf8] hover:bg-white transition-colors cursor-pointer"
            >
              <motion.h3
                className="mb-3 text-[#101522]"
                style={{ fontSize: '15px', fontWeight: 400 }}
                whileHover={{ color: '#1747ff' }}
                transition={{ duration: 0.2 }}
              >
                {card.title}
              </motion.h3>
              <p className="text-[#5f6677]" style={{ fontSize: '14px', fontWeight: 300, lineHeight: 1.65 }}>
                {card.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="mt-10 flex items-center gap-6"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
            <Link
              href="/demo"
              className="inline-flex items-center gap-2 text-sm font-medium px-6 h-11 rounded-full bg-[#1747ff] text-white hover:bg-[#143ee0] transition-colors"
            >
              Talk to sales
            </Link>
          </motion.div>
          <motion.div
            whileHover={{ x: 4 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <Link href="/pricing" className="text-sm text-[#6b6560] hover:text-[#0c0a08] transition-colors">
              View pricing →
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
