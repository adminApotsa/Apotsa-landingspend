import Link from 'next/link'
import { Camera, FileCheck, Zap, Shield, ClipboardList, Globe } from 'lucide-react'
import { BookDemoButton } from '@/components/BookDemoButton'

export const metadata = {
  title: 'Spend Management — APOTSA',
  description: 'Submit, approve, reimburse, and reconcile GST in one platform. Built for Indian finance teams.',
}

const features = [
  {
    icon: Camera,
    title: 'AI-powered receipt extraction',
    body: 'Forward a receipt via WhatsApp or snap a photo in-app. Claude extracts vendor name, GSTIN, invoice date, and amount. Verified by you in 5 seconds.',
  },
  {
    icon: ClipboardList,
    title: 'Multi-level approvals that enforce themselves',
    body: 'Set thresholds once. Auto-approve under ₹5,000. Route ₹5K–10K to managers. Escalate amounts over ₹10K to finance. Zero email threads.',
  },
  {
    icon: FileCheck,
    title: 'GST reconciliation in 60 seconds',
    body: 'Upload GSTR-2B JSON. APOTSA\'s matching engine links each expense to supplier invoices. Flag Section 17(5) blocked ITC automatically. Export Tally CSV.',
  },
  {
    icon: Zap,
    title: 'Instant UPI reimbursements',
    body: 'Powered by Cashfree. Process bulk payouts in one click. Money hits employee UPI accounts in 10 seconds. ₹2 per transaction.',
  },
  {
    icon: Shield,
    title: 'Complete audit trail',
    body: 'Every approval, rejection, and payout logged automatically. Filter by employee, date, or category. Export for audits.',
  },
  {
    icon: Globe,
    title: 'Built for Indian businesses',
    body: 'GSTIN validation, IFSC verification, UPI-first payouts, Tally export. Designed for the way Indian finance teams work.',
  },
]

const faq = [
  {
    q: 'How does GST reconciliation work?',
    a: 'You upload your GSTR-2B JSON file from the GST portal. APOTSA parses the file, extracts all supplier invoices, and fuzzy-matches them against your expenses using vendor name, GSTIN, and invoice amount. You\'ll see a match confidence score and can review unmatched items manually.',
  },
  {
    q: 'Which banks support reimbursements?',
    a: 'We support all UPI-enabled bank accounts for reimbursements. Employees can also provide bank account details (IFSC + account number) for NEFT transfers. Payouts are processed via Cashfree Payouts.',
  },
  {
    q: 'Can I import existing data?',
    a: 'Yes. You can import historical expenses via CSV. We also support direct integration with Tally for existing accounting data.',
  },
  {
    q: 'Is my data secure?',
    a: 'All data is encrypted at rest and in transit. We use Supabase (AWS) infrastructure. You can export or delete your data at any time. We never sell your data.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most teams are up and running in under 30 minutes. Add your company details, set approval thresholds, invite your team, and you\'re done.',
  },
]

export default function SpendManagementPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <p className="text-sm font-medium tracking-wide text-blue-600 uppercase">Spend Management</p>
          <h1 className="text-5xl md:text-6xl font-semibold text-stone-900 mt-3 max-w-3xl leading-tight">
            Spend management built for Indian compliance
          </h1>
          <p className="text-xl text-stone-600 mt-6 max-w-2xl leading-relaxed">
            Submit, approve, reimburse, and reconcile GST in one platform. Built for the workflows Indian finance teams actually use.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <BookDemoButton className="bg-blue-600 text-white text-sm font-medium px-6 h-12 rounded-lg hover:bg-blue-700 transition-colors flex items-center">
              See a demo
            </BookDemoButton>
            <Link href="/demo" className="bg-white border border-stone-200 text-stone-700 text-sm font-medium px-6 h-12 rounded-lg hover:border-stone-300 transition-colors flex items-center">
              Book a demo
            </Link>
          </div>
          {/* TODO: Replace with real dashboard screenshot */}
          <div className="mt-12 aspect-video bg-stone-100 rounded-2xl border border-stone-200 flex items-center justify-center">
            <span className="text-stone-400 text-sm">Spend management dashboard preview</span>
          </div>
        </div>
      </section>

      {/* Customer outcomes */}
      <section className="py-16 bg-white border-y border-stone-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { value: '10×', label: 'Faster month-end close' },
              { value: '₹2.4L', label: 'Recovered annually in missed ITC' },
              { value: '95%', label: 'Auto-match rate on GSTR-2B' },
            ].map(({ value, label }) => (
              <div key={label} className="p-8 border border-stone-200 rounded-2xl">
                <div className="text-5xl font-semibold tabular-nums text-stone-900">{value}</div>
                <div className="text-sm text-stone-500 mt-2">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature blocks — alternating layout */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 space-y-24">
          {features.map((feature, i) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.title}
                className={`grid grid-cols-1 md:grid-cols-2 gap-16 items-center ${
                  i % 2 === 1 ? 'md:[direction:rtl]' : ''
                }`}
              >
                <div className={i % 2 === 1 ? 'md:[direction:ltr]' : ''}>
                  <Icon className="h-10 w-10 text-blue-600" />
                  <h2 className="text-3xl font-semibold text-stone-900 mt-6">{feature.title}</h2>
                  <p className="text-stone-600 mt-4 leading-relaxed">{feature.body}</p>
                </div>
                <div className={`aspect-video bg-stone-100 rounded-2xl border border-stone-200 ${i % 2 === 1 ? 'md:[direction:ltr]' : ''}`} />
              </div>
            )
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-stone-50 border-y border-stone-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center">
            <p className="text-sm font-medium tracking-wide text-blue-600 uppercase">How it works</p>
            <h2 className="text-4xl font-semibold text-stone-900 mt-3">From receipt to payout in 3 steps</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            {[
              { step: '01', title: 'Submit receipt', body: 'Upload a photo, forward a WhatsApp message, or fill in the form manually. AI auto-fills vendor, amount, and GST details.' },
              { step: '02', title: 'Get approved', body: 'Automatic routing based on your approval policy. Small expenses auto-approve instantly. Larger amounts get reviewed.' },
              { step: '03', title: 'Receive payment', body: 'Once approved, we process your reimbursement via UPI. Money arrives in your account within 10 seconds.' },
            ].map(({ step, title, body }) => (
              <div key={step} className="p-8 bg-white border border-stone-200 rounded-2xl">
                <div className="tabular-nums text-4xl font-semibold text-stone-200">{step}</div>
                <h3 className="font-semibold text-stone-900 mt-4">{title}</h3>
                <p className="text-stone-600 mt-2 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-semibold text-stone-900 text-center">Frequently asked questions</h2>
          <div className="mt-12 space-y-8">
            {faq.map(({ q, a }) => (
              <div key={q} className="border-b border-stone-100 pb-8 last:border-0">
                <h3 className="font-semibold text-stone-900">{q}</h3>
                <p className="text-stone-600 mt-3 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-stone-900 text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-semibold">Start running finance better today</h2>
          <p className="text-stone-300 mt-4">Free for teams under 10. No credit card required.</p>
          <BookDemoButton className="mt-8 inline-flex items-center bg-white text-stone-900 text-sm font-medium px-8 h-12 rounded-lg hover:bg-stone-100 transition-colors">
            See a demo
          </BookDemoButton>
        </div>
      </section>
    </>
  )
}
