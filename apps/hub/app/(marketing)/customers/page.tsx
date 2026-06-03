import Link from 'next/link'
import { Quote, Star, TrendingUp, Users2 } from 'lucide-react'
import { BookDemoButton } from '@/components/BookDemoButton'

export const metadata = {
  title: 'Customers — APOTSA',
  description: 'See how teams use APOTSA to simplify spend, approvals, reimbursements, and GST compliance.',
}

const highlights = [
  { value: '40%', label: 'less manual expense follow-up' },
  { value: '10x', label: 'faster approval routing' },
  { value: '1 place', label: 'for spend, cards, and GST' },
]

const testimonials = [
  {
    quote: 'APOTSA turned our expense process from a weekly fire drill into something the team barely thinks about.',
    name: 'Ananya Rao',
    role: 'Finance Lead, Series B SaaS',
  },
  {
    quote: 'We finally have one workflow for approvals, reimbursements, and GST. The visibility is the real win.',
    name: 'Vikram Mehta',
    role: 'CFO, CloudCo Technologies',
  },
  {
    quote: 'Our managers stopped chasing spreadsheets. Policy enforcement happens automatically, which saves everyone time.',
    name: 'Sana Khan',
    role: 'Operations Director, D2C Brand',
  },
]

export default function CustomersPage() {
  return (
    <main className="bg-[#fbfaf8] text-[#101522]">
      <section className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-28">
        <div className="max-w-3xl">
          <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">Customers</p>
          <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight leading-[0.95]">Teams that want finance to move faster</h1>
          <p className="mt-6 text-lg md:text-xl leading-8 text-[#4b5563]">
            APOTSA helps startups and growing companies reduce admin, tighten controls, and get a clearer picture of business spend.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          {highlights.map((item) => (
            <div key={item.label} className="rounded-3xl border border-[rgba(21,28,42,0.09)] bg-white p-6 shadow-[0_20px_60px_rgba(16,21,34,0.06)]">
              <div className="text-3xl font-semibold tracking-tight text-[#101522]">{item.value}</div>
              <p className="mt-2 text-sm leading-6 text-[#6b6560]">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-[rgba(21,28,42,0.09)] bg-white">
        <div className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-24">
          <div className="flex items-center gap-3">
            <Quote className="h-5 w-5 text-[#1747ff]" />
            <p className="text-xs uppercase tracking-[0.24em] text-[#1747ff] font-semibold">What customers say</p>
          </div>
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            {testimonials.map((item) => (
              <figure key={item.name} className="rounded-[1.75rem] border border-[rgba(21,28,42,0.08)] bg-[#fbfaf8] p-7">
                <blockquote className="text-base leading-8 text-[#374151]">“{item.quote}”</blockquote>
                <figcaption className="mt-6">
                  <div className="flex items-center gap-1 text-[#1747ff]">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <div className="mt-4 text-sm font-semibold text-[#101522]">{item.name}</div>
                  <div className="text-sm text-[#6b6560]">{item.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-screen-xl mx-auto px-6 md:px-10 py-20 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="rounded-[2rem] bg-[#101522] text-white p-8 md:p-10">
            <Users2 className="h-6 w-6 text-[#8fb2ff]" />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">Built with finance and ops teams in mind</h2>
            <p className="mt-4 text-white/72 leading-8">
              APOTSA is for teams that need policy, speed, and clean visibility in the same workflow. It is especially useful for startups and scaling enterprises in India.
            </p>
          </div>

          <div className="rounded-[2rem] border border-[rgba(21,28,42,0.09)] bg-white p-8 md:p-10">
            <TrendingUp className="h-6 w-6 text-[#1747ff]" />
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">Want to see it for your team?</h2>
            <p className="mt-4 text-[#4b5563] leading-8">
              Book a demo to walk through approvals, reimbursements, card controls, and GST reconciliation using your own workflows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className="h-11 px-5 rounded-full bg-[#1747ff] text-white text-sm font-medium inline-flex items-center hover:bg-[#143ee0] transition-colors">
                Book a demo
              </Link>
              <BookDemoButton className="h-11 px-5 rounded-full border border-[rgba(21,28,42,0.1)] text-sm font-medium inline-flex items-center hover:bg-[#f7f5f2] transition-colors">
                See a demo
              </BookDemoButton>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}