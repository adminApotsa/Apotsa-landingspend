import Link from 'next/link'
import { Lock, Tag, Bell, Sparkles, Building, Shield } from 'lucide-react'
import { CardVisuals } from '@/components/marketing/CardVisuals'
import { WaitlistForm } from '@/components/marketing/WaitlistForm'

export const metadata = {
  title: 'Corporate Cards — APOTSA',
  description: 'Issue physical and virtual cards with real-time controls. No personal guarantee. Coming Q2 2026.',
}

const features = [
  { icon: Lock, title: 'Vendor-specific limits', body: 'Lock each card to specific vendors. Marketing cards work at ad platforms, travel cards at airlines only.' },
  { icon: Tag, title: 'Category-based controls', body: 'Set spending categories per card. Auto-block out-of-policy transactions before they happen.' },
  { icon: Bell, title: 'Real-time notifications', body: 'Get instant Slack and SMS alerts for every transaction. Spot anomalies before month-end.' },
  { icon: Sparkles, title: 'Auto-categorization', body: 'Every transaction is automatically categorized using AI. No manual data entry for finance.' },
  { icon: Building, title: 'Department-level cards', body: 'Issue cards per department with separate budgets, managers, and reporting.' },
  { icon: Shield, title: 'No personal credit check', body: 'Cards are issued against your company balance. No director guarantees or personal credit impact.' },
]

const faq = [
  {
    q: 'When will corporate cards be available?',
    a: 'We\'re targeting Q2 2026 for beta access. Join the waitlist to be first in line.',
  },
  {
    q: 'Will cards work internationally?',
    a: 'The initial launch will support domestic (India) transactions. International support is planned for Q3 2026.',
  },
  {
    q: 'Are these physical or virtual cards?',
    a: 'Both. You\'ll be able to issue virtual cards instantly and request physical cards that arrive within 5 business days.',
  },
  {
    q: 'What network will the cards be on?',
    a: 'We\'re partnering with Visa. Cards will work at any Visa-accepting merchant in India.',
  },
  {
    q: 'How are card limits set?',
    a: 'You set monthly limits per card at the department or individual level. Limits can be adjusted in real-time.',
  },
]

export default function CardsPage() {
  return (
    <>
      {/* Hero */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <p className="text-sm font-medium tracking-wide text-blue-600 uppercase">Corporate Cards</p>
          <h1 className="text-5xl md:text-6xl font-semibold text-stone-900 mt-3 max-w-3xl mx-auto leading-tight">
            Corporate cards built for Indian businesses
          </h1>
          <p className="text-xl text-stone-600 mt-6 max-w-2xl mx-auto leading-relaxed">
            Issue physical and virtual cards with real-time controls. No personal guarantee. Coming Q2 2026.
          </p>
          <div className="mt-8">
            <a href="#waitlist" className="bg-blue-600 text-white text-sm font-medium px-6 h-12 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center">
              Join waitlist
            </a>
          </div>
        </div>
      </section>

      {/* Card visuals */}
      <section className="py-16 bg-stone-900">
        <div className="max-w-6xl mx-auto px-6">
          <CardVisuals />
          <p className="text-center text-stone-500 text-xs mt-8">Preview only — not real cards</p>
        </div>
      </section>

      {/* Features grid */}
      <section className="py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center">
            <h2 className="text-4xl font-semibold text-stone-900">Everything you need. Nothing you don't.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="p-8 border border-stone-200 rounded-2xl">
                <Icon className="h-6 w-6 text-blue-600" />
                <h3 className="font-semibold text-stone-900 mt-4">{title}</h3>
                <p className="text-stone-600 mt-2 text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-stone-50 border-y border-stone-100">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center">
            <h2 className="text-4xl font-semibold text-stone-900">How it works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            {[
              { step: '01', title: 'Issue a card', body: 'Create a virtual card in 30 seconds. Set the department, limit, and allowed categories.' },
              { step: '02', title: 'Employee uses it', body: 'Tap to pay or copy card details for online purchases. Every transaction is tracked in real-time.' },
              { step: '03', title: 'Finance reviews', body: 'Transactions auto-categorize and sync to your books. No expense reports needed.' },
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

      {/* Comparison table */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-semibold text-stone-900 text-center">How APOTSA Cards compare</h2>
          <div className="mt-12 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className="text-left py-3 pr-6 text-stone-500 font-medium w-40">Feature</th>
                  <th className="text-center py-3 px-4 text-stone-700 font-medium">Manual cards</th>
                  <th className="text-center py-3 px-4 text-stone-700 font-medium">Personal + reimburse</th>
                  <th className="text-center py-3 px-4 text-blue-600 font-semibold">APOTSA Cards</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {[
                  ['Speed', '3–5 days', 'Instant', 'Instant'],
                  ['Controls', 'None', 'None', 'Full vendor/category controls'],
                  ['Visibility', 'Statement only', 'None', 'Real-time'],
                  ['Personal liability', 'Company', 'Employee', 'None'],
                  ['Cashback', 'Varies', 'Employee\'s', 'Company reward points'],
                  ['Approvals', 'Manual', 'Post-purchase', 'Pre-approved policy'],
                ].map(([feature, a, b, c]) => (
                  <tr key={feature as string}>
                    <td className="py-3 pr-6 text-stone-600 font-medium">{feature}</td>
                    <td className="text-center py-3 px-4 text-stone-500">{a}</td>
                    <td className="text-center py-3 px-4 text-stone-500">{b}</td>
                    <td className="text-center py-3 px-4 text-blue-600 font-medium">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 bg-stone-50">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-3xl font-semibold text-stone-900 text-center">Frequently asked questions</h2>
          <div className="mt-12 space-y-8">
            {faq.map(({ q, a }) => (
              <div key={q} className="border-b border-stone-200 pb-8 last:border-0">
                <h3 className="font-semibold text-stone-900">{q}</h3>
                <p className="text-stone-600 mt-3 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Waitlist */}
      <section id="waitlist" className="py-24 bg-white border-t border-stone-100">
        <div className="max-w-lg mx-auto px-6 text-center">
          <h2 className="text-3xl font-semibold text-stone-900">Join the waitlist</h2>
          <p className="text-stone-600 mt-4">Be the first to access APOTSA Corporate Cards when we launch in Q2 2026.</p>
          <WaitlistForm />
        </div>
      </section>
    </>
  )
}
