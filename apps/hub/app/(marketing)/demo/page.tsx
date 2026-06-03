import Link from 'next/link'
import { CalendarClock, CheckCircle2, MonitorPlay, ShieldCheck } from 'lucide-react'
import { BookDemoButton } from '@/components/BookDemoButton'
import { DemoCalendar } from './DemoCalendar'

export const metadata = {
  title: 'Book a Demo — APOTSA',
  description: 'Book a product walkthrough for APOTSA spend management.',
}

const agenda = [
  'See expense submission, approvals, and policy enforcement end to end',
  'Walk through reimbursements, GST reconciliation, and audit trails',
  'Discuss rollout for your finance and operations teams',
]

export default function DemoPage() {
  return (
    <main className="bg-[#fbfaf8] text-[#101522]">
      <section className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">Demo</p>
            <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95]">See APOTSA in action</h1>
            <p className="mt-6 text-lg md:text-xl leading-8 text-[#4b5563] max-w-2xl">
              A short product walkthrough is the fastest way to understand how APOTSA helps Indian teams manage spend, approvals, reimbursements, and GST in one workflow.
            </p>

            <div className="mt-10 space-y-4">
              {agenda.map((item) => (
                <div key={item} className="flex items-start gap-3 rounded-2xl border border-[rgba(21,28,42,0.08)] bg-white p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#1747ff] shrink-0" />
                  <span className="text-sm md:text-base leading-7 text-[#374151]">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] bg-[#101522] text-white p-8 md:p-10 shadow-[0_24px_80px_rgba(16,21,34,0.18)]">
            <MonitorPlay className="h-6 w-6 text-[#8fb2ff]" />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">What you&apos;ll get</h2>
            <div className="mt-6 space-y-4 text-sm leading-7 text-white/72">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex gap-3">
                <CalendarClock className="h-5 w-5 text-[#8fb2ff] shrink-0 mt-0.5" />
                <span>30-minute live walkthrough with the product flow</span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex gap-3">
                <ShieldCheck className="h-5 w-5 text-[#8fb2ff] shrink-0 mt-0.5" />
                <span>Advice on setup, policy design, and permissions</span>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 flex gap-3">
                <CheckCircle2 className="h-5 w-5 text-[#8fb2ff] shrink-0 mt-0.5" />
                <span>Answers on pricing, integrations, and rollout timing</span>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <BookDemoButton className="h-11 px-5 rounded-full bg-white text-[#101522] text-sm font-medium inline-flex items-center hover:bg-white/90 transition-colors">
                Pick a time
              </BookDemoButton>
              <Link href="mailto:hello@apotsa.com" className="h-11 px-5 rounded-full border border-white/15 text-sm font-medium inline-flex items-center hover:bg-white/5 transition-colors">
                Email us instead
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-screen-xl mx-auto px-6 md:px-10 pb-20 md:pb-28">
        <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">Pick a time that works</h2>
        <div className="mt-6 rounded-[2rem] border border-[rgba(21,28,42,0.08)] bg-white p-2 md:p-4 shadow-[0_24px_80px_rgba(16,21,34,0.08)] overflow-hidden">
          <DemoCalendar />
        </div>
      </section>
    </main>
  )
}