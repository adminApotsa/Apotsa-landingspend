'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'

const features = [
  {
    label: 'Visibility',
    headline: 'See every rupee before it moves.',
    body: 'Set limits, route exceptions, and keep the full approval trail visible. Finance stays in control without asking for screenshots or status updates.',
    stat: { value: '₹2.4L', sub: 'avg ITC recovered per company per year' },
    visual: <GSTVisual />,
    flip: false,
  },
  {
    label: 'Payouts',
    headline: 'Push reimbursements without the bottlenecks.',
    body: 'Batch approvals, release payouts, and generate the record trail automatically. Employees get paid fast and finance keeps the audit history clean.',
    stat: { value: '10 sec', sub: 'average payout settlement time' },
    visual: <PayoutsVisual />,
    flip: true,
  },
  {
    label: 'Approvals',
    headline: 'Build policies that don\'t break at scale.',
    body: 'Configure approval chains by amount, department, or project. Managers approve from mobile and finance gets one place to review every exception.',
    stat: { value: '10×', sub: 'faster expense cycle vs email approvals' },
    visual: <ApprovalsVisual />,
    flip: false,
  },
]

function GSTVisual() {
  return (
    <div
      className="rounded-[1.75rem] p-5 h-64 flex flex-col lp-panel"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-[#5f6677]">Approval queue</span>
        <span className="text-xs text-[#5f6677]">95% matched</span>
      </div>
      {[
        { vendor: 'AWS India', amount: '₹48,200', matched: true },
        { vendor: 'Razorpay', amount: '₹12,400', matched: true },
        { vendor: 'Swiggy Biz', amount: '₹8,700', matched: false },
        { vendor: 'Airtel Corp', amount: '₹3,200', matched: true },
      ].map((row) => (
        <div key={row.vendor} className="flex items-center justify-between py-2.5 border-b border-[rgba(21,28,42,0.08)] last:border-0">
          <span className="text-sm text-[#101522]" style={{ fontWeight: 300 }}>{row.vendor}</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[#101522]" style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 300 }}>{row.amount}</span>
            <div
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: row.matched ? '#1747ff' : '#d8dee9' }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}

function PayoutsVisual() {
  return (
    <div
      className="rounded-[1.75rem] p-5 h-64 flex flex-col justify-between lp-panel"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs text-[#5f6677]">Bulk payout · May 2026</span>
        <span className="text-xs text-[#9aa3b2]">438 employees</span>
      </div>
      <div className="text-center">
        <p style={{ fontSize: '48px', fontWeight: 300, letterSpacing: '-0.04em', color: '#0c0a08', fontVariantNumeric: 'tabular-nums' }}>
          ₹18.4L
        </p>
        <p className="text-sm mt-1 text-[#9aa3b2]" style={{ fontWeight: 300 }}>disbursed in 10 seconds</p>
      </div>
      <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white border border-[rgba(21,28,42,0.08)]">
        <div className="w-1.5 h-1.5 rounded-full bg-[#1747ff]" />
        <span className="text-xs text-[#5f6677]">All 438 reimbursements settled</span>
      </div>
    </div>
  )
}

function ApprovalsVisual() {
  return (
    <div
      className="rounded-[1.75rem] p-5 h-64 flex flex-col gap-3 lp-panel"
    >
      <span className="text-xs text-[#5f6677] mb-1">Client dinner · ₹12,400</span>
      {[
        { name: 'Expense submitted', who: 'Arjun Nair', done: true, time: '2:14 PM' },
        { name: 'Manager review', who: 'Priya Sharma', done: true, time: '2:31 PM' },
        { name: 'Finance approval', who: 'Vikram Patel', done: false, active: true, time: 'Pending' },
        { name: 'UPI payout', who: 'Auto-disbursement', done: false, active: false, time: '—' },
      ].map((item, i) => (
        <div key={i} className="flex items-center gap-3">
          <div
            className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
            style={{
              background: item.done ? '#101522' : '#f3efe9',
              border: `1px solid ${item.done ? '#101522' : 'rgba(21,28,42,0.08)'}`,
            }}
          >
            {item.done && (
              <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                <path d="M1.5 4.5l2 2 4-4" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {!item.done && item.active && <div className="w-1.5 h-1.5 rounded-full bg-[#1747ff]" />}
          </div>
          <div className="flex-1">
            <p className="text-xs text-[#101522]" style={{ fontWeight: item.done ? 300 : 400 }}>{item.name}</p>
          </div>
          <span className="text-xs text-[#9aa3b2]">{item.time}</span>
        </div>
      ))}
    </div>
  )
}

function Spotlight({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={`grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 items-center py-20 md:py-28 ${index > 0 ? 'border-t border-[#e8e4e0]' : ''}`}
    >
      <div className={feature.flip ? 'lg:order-2' : ''}>
        <p className="text-xs uppercase tracking-widest text-[#b0aba6] mb-5">{feature.label}</p>
        <h3
          style={{
            fontSize: 'clamp(26px, 3.5vw, 42px)',
            fontWeight: 300,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#101522',
            maxWidth: '400px',
          }}
        >
          {feature.headline}
        </h3>
        <p className="mt-6 text-[#5f6677]" style={{ fontSize: '16px', fontWeight: 300, lineHeight: 1.7, maxWidth: '380px' }}>
          {feature.body}
        </p>
        <div className="mt-10">
          <p style={{ fontSize: 'clamp(34px, 4vw, 48px)', fontWeight: 300, letterSpacing: '-0.04em', color: '#3b82f6', fontVariantNumeric: 'tabular-nums' }}>
            {feature.stat.value}
          </p>
          <p className="mt-1 text-sm text-[#9aa3b2]" style={{ fontWeight: 300 }}>{feature.stat.sub}</p>
        </div>
      </div>
      <div className={feature.flip ? 'lg:order-1' : ''}>{feature.visual}</div>
    </motion.div>
  )
}

export function FeatureSpotlights() {
  return (
    <section className="border-t border-[rgba(21,28,42,0.09)]">
      <div className="max-w-screen-2xl mx-auto px-6 md:px-10">
        {features.map((f, i) => (
          <Spotlight key={f.label} feature={f} index={i} />
        ))}
      </div>
    </section>
  )
}
