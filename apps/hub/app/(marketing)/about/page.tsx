import Link from 'next/link'
import { CheckCircle2, Globe2, ShieldCheck, Sparkles, Users, Workflow } from 'lucide-react'
import { BookDemoButton } from '@/components/BookDemoButton'

export const metadata = {
  title: 'About APOTSA',
  description: "Learn how APOTSA is building modern spend management infrastructure for Indian businesses.",
}

const principles = [
  {
    icon: Workflow,
    title: 'Built for real finance workflows',
    body: 'APOTSA is designed around the way Indian teams actually work: approvals, reimbursements, GST, and audit trails in one system.',
  },
  {
    icon: ShieldCheck,
    title: 'Control with clarity',
    body: 'Every policy, threshold, and payout is visible. Finance gets the control it needs without slowing the business down.',
  },
  {
    icon: Globe2,
    title: 'Made for India',
    body: 'GSTIN validation, UPI-first workflows, bank details, and compliance-friendly automation are core to the product, not an afterthought.',
  },
  {
    icon: Users,
    title: 'Designed for growing teams',
    body: 'From startups to scaling enterprises, APOTSA helps finance teams move faster, spend smarter, and close the books with confidence.',
  },
]

const proofPoints = [
  { value: '1 platform', label: 'for spend, approvals, reimbursements, and GST' },
  { value: 'Indian-first', label: 'compliance and payment workflows' },
  { value: 'Less manual work', label: 'so finance teams can focus on decisions' },
]

export default function AboutPage() {
  return (
    <main className="bg-[#fbfaf8] text-[#0f172a]">
      <section className="border-b border-[rgba(21,28,42,0.09)]">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">Company</p>
            <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight text-[#101522] leading-[0.95]">
              About APOTSA
            </h1>
            <p className="mt-6 text-lg md:text-xl text-[#4b5563] leading-8 max-w-2xl">
              APOTSA is India's answer to modern spend management — a powerful SaaS platform built to give Indian businesses the financial control, visibility, and automation they deserve. We are redefining how companies manage corporate spending, from procurement to reconciliation, with technology that is fast, intelligent, and built for the Indian market.
            </p>
            <p className="mt-4 text-lg md:text-xl text-[#4b5563] leading-8 max-w-2xl">
              Whether you are a high-growth startup or a scaling enterprise, APOTSA gives your finance team the tools to move faster, spend smarter, and close the books with confidence.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            {proofPoints.map((point) => (
              <div key={point.label} className="rounded-3xl border border-[rgba(21,28,42,0.09)] bg-white/80 p-6 shadow-[0_20px_60px_rgba(16,21,34,0.06)] backdrop-blur-sm">
                <div className="text-3xl font-semibold tracking-tight text-[#101522]">{point.value}</div>
                <p className="mt-2 text-sm leading-6 text-[#6b6560]">{point.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">What we believe</p>
            <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight text-[#101522]">
              Spend management should feel like infrastructure, not admin work.
            </h2>
            <p className="mt-5 text-base md:text-lg leading-8 text-[#4b5563] max-w-xl">
              APOTSA helps teams remove the friction between spending and finance operations. Instead of patching together approvals, reimbursements, card controls, and reconciliation across multiple tools, we bring the entire workflow into one place.
            </p>
            <div className="mt-8 space-y-4 text-[#101522]">
              {[
                'Policy-driven approvals that adapt to your company',
                'GST-aware expense workflows for Indian businesses',
                'Fast reimbursements with clear audit trails',
                'A finance-first product culture built for scale',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl bg-white p-4 border border-[rgba(21,28,42,0.08)]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#1747ff] shrink-0" />
                  <span className="text-sm md:text-base text-[#374151] leading-6">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-[rgba(21,28,42,0.09)] bg-[#101522] p-8 md:p-10 text-white shadow-[0_24px_80px_rgba(16,21,34,0.18)]">
            <p className="text-xs uppercase tracking-[0.24em] text-white/50 font-semibold">Why now</p>
            <h3 className="mt-4 text-2xl md:text-3xl font-semibold tracking-tight leading-tight">
              Indian finance teams deserve better tools than spreadsheets, email chains, and disconnected approvals.
            </h3>
            <p className="mt-5 text-white/72 leading-8 text-sm md:text-base">
              APOTSA is built to close that gap with modern software that understands Indian compliance, banking, and business operations.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {principles.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <Icon className="h-5 w-5 text-[#8fb2ff]" />
                  <h4 className="mt-4 text-sm font-semibold text-white">{title}</h4>
                  <p className="mt-2 text-sm leading-6 text-white/68">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[rgba(21,28,42,0.09)] bg-white">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-10 items-start">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">About the Founder</p>
              <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight text-[#101522]">
                Mohit Yadav
              </h2>
              <div className="mt-6 space-y-5 text-[#4b5563] leading-8 text-base md:text-lg max-w-3xl">
                <p>
                  Mohit Yadav is the Founder of APOTSA, on a mission to bring world-class spend management infrastructure to Indian businesses. Inspired by the impact platforms like Ramp have had in the US market, Mohit set out to build a solution purpose-built for India — one that understands the nuances of Indian compliance, banking, and business operations.
                </p>
                <p>
                  With a deep conviction that Indian finance teams deserve better tools, Mohit founded APOTSA to close the gap between global financial innovation and the Indian enterprise. He combines a builder's mindset with an operator's discipline, driving APOTSA's product vision, growth strategy, and culture from the ground up.
                </p>
                <p>
                  Mohit believes that smart spending is not just a finance function — it is a competitive advantage.
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-[rgba(21,28,42,0.09)] bg-[#fbfaf8] p-8 shadow-[0_20px_60px_rgba(16,21,34,0.05)]">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-[#1747ff] text-white flex items-center justify-center text-xl font-semibold">
                  MY
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#101522]">Mohit Yadav</p>
                  <p className="text-sm text-[#6b6560]">Founder, APOTSA</p>
                </div>
              </div>
              <div className="mt-8 grid gap-4">
                {[
                  'Product vision focused on India-first finance workflows',
                  'Designed for fast-moving teams that need control without friction',
                  'Building APOTSA as the operating system for business spend',
                ].map((line) => (
                  <div key={line} className="rounded-2xl bg-white border border-[rgba(21,28,42,0.08)] p-4 text-sm leading-6 text-[#374151] flex gap-3">
                    <Sparkles className="h-4 w-4 text-[#1747ff] mt-1 shrink-0" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-24">
        <div className="rounded-[2rem] bg-[#101522] text-white p-8 md:p-12 overflow-hidden relative">
          <div className="max-w-2xl relative z-10">
            <p className="text-xs uppercase tracking-[0.24em] text-white/50 font-semibold">Next step</p>
            <h2 className="mt-4 text-3xl md:text-4xl font-semibold tracking-tight">See APOTSA in action</h2>
            <p className="mt-4 text-white/72 leading-8">
              Explore spend management, approvals, reimbursements, and GST reconciliation in a product built for Indian teams.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <BookDemoButton className="h-12 px-6 rounded-full bg-white text-[#101522] text-sm font-medium inline-flex items-center hover:bg-white/90 transition-colors">
                See a demo
              </BookDemoButton>
              <Link href="/demo" className="h-12 px-6 rounded-full border border-white/15 text-sm font-medium inline-flex items-center hover:bg-white/5 transition-colors">
                Book a demo
              </Link>
            </div>
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(23,71,255,0.28),transparent_40%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_35%)]" />
        </div>
      </section>
    </main>
  )
}